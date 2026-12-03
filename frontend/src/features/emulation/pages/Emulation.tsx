import { useState } from "react";
import { useParams } from "react-router-dom";
import { AlertTriangle, BookOpen } from "lucide-react";
import { useEmulation } from "@features/emulation/hooks/useEmulation";
import { RankingTable } from "@features/emulation/pages/RankingTable";
import { HistoryTable } from "@features/emulation/pages/HistoryTable";
import { GroupSidebar } from "@features/emulation/pages/GroupSidebar";
import { Modal } from "@shared/components/ui/Modal";
import type { WeekItem } from "@features/emulation/types";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { PageLoader } from "@shared/components/ui/PageLoader";
import { Button } from "@shared/components/Button";

export const Emulation = () => {
  const { classId } = useParams<{ classId: string }>();
  const {
    data,
    groups,
    isLoading,
    filters,
    weeks,
    setFilters,
    addGroup,
    addPoint,
    editGroup,
    removeGroup,
    fetchGroupMembers,
    fetchUngroupedMembers,
    addMemberToGroup,
    removeMemberFromGroup,
  } = useEmulation(classId!);

  const [selectedTeam, setSelectedTeam] = useState(1);
  const [showPointModal, setShowPointModal] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [pointForm, setPointForm] = useState<{
    content: string;
    points: number | string;
  }>({
    content: "",
    points: 0,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<number | null>(null);
  const showToast = useToastStore((state) => state.showToast);

  if (isLoading || !data) {
    return <PageLoader label="Đang tải dữ liệu thi đua…" />;
  }

  const handleSubmitPoint = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const pointsToSubmit = Number(pointForm.points);
    if (!pointForm.content.trim()) {
      showToast("Vui lòng nhập nội dung!", ToastType.WARNING);
      return;
    }
    if (isNaN(pointsToSubmit) || pointsToSubmit === 0) {
      showToast("Số điểm không hợp lệ!", ToastType.ERROR);
      return;
    }

    try {
      setIsSubmitting(true);
      const result = await addPoint(
        selectedTeam,
        pointForm.content,
        pointsToSubmit,
      );

      if (result.success) {
        setShowPointModal(false);
        setPointForm({ content: "", points: 0 });
        showToast(
          `Đã ghi ${pointsToSubmit} điểm cho Tổ ${selectedTeam}!`,
          ToastType.SUCCESS,
        );
      } else {
        showToast("Ghi điểm thất bại. Vui lòng thử lại!", ToastType.ERROR);
      }
    } catch (error) {
      console.error("Lỗi nhập điểm:", error);
      showToast("Đã có lỗi xảy ra khi ghi điểm!", ToastType.ERROR);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="flex items-center gap-2.5 bg-[var(--bg-surface)] px-3.5 py-2 rounded-[var(--r-lg)] border border-[var(--rule)] shadow-[var(--shadow-xs)]">
          <label
            htmlFor="emulation-week-select"
            className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-wider shrink-0"
          >
            Tuần:
          </label>
          <select
            id="emulation-week-select"
            className="text-xs sm:text-sm font-semibold bg-transparent text-[var(--ink-1)] border-none p-0 cursor-pointer outline-none"
            value={filters.startDate}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
              const selected = (weeks as WeekItem[]).find(
                (w) => w.start_at === e.target.value,
              );
              if (selected) {
                setFilters({
                  startDate: selected.start_at,
                  endDate: selected.end_at,
                });
              }
            }}
          >
            {(weeks as WeekItem[]).map((w) => (
              <option key={w.week} value={w.start_at}>
                Tuần {w.week} ({w.formatted_start_at} – {w.formatted_end_at})
                {w.is_current_week ? " · Hiện tại" : ""}
              </option>
            ))}
          </select>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setShowRulesModal(true)}
          leftIcon={<BookOpen size={15} className="text-[var(--teal)]" />}
          className="border-[var(--teal-border)] bg-[var(--teal-fill)] text-[var(--teal-text)]"
        >
          Nội quy thi đua
        </Button>
      </div>

      {/* Group Sidebar & History */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <div className="lg:col-span-1">
          <GroupSidebar
            classId={classId!}
            groups={groups}
            selectedTeam={selectedTeam}
            setSelectedTeam={setSelectedTeam}
            addGroup={addGroup}
            editGroup={editGroup}
            setShowDeleteModal={setShowDeleteModal}
            fetchGroupMembers={fetchGroupMembers}
            fetchUngroupedMembers={fetchUngroupedMembers}
            addMemberToGroup={addMemberToGroup}
            removeMemberFromGroup={removeMemberFromGroup}
          />
        </div>

        <div className="lg:col-span-3 min-w-0">
          <HistoryTable
            selectedTeam={selectedTeam}
            history={data.history}
            onOpenPointModal={() => setShowPointModal(true)}
          />
        </div>
      </div>

      {/* Rankings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <RankingTable title="Xếp hạng tuần" rows={data.weeklyRanking} />
        <RankingTable title="Xếp hạng tháng" rows={data.monthlyRanking} />
      </div>

      {/* Point Modal */}
      <Modal
        isOpen={showPointModal}
        onClose={() => {
          setShowPointModal(false);
          setPointForm({ content: "", points: 0 });
        }}
        title={`Ghi điểm Tổ ${selectedTeam}`}
        size="sm"
      >
        <form onSubmit={handleSubmitPoint} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="point-content" className="input-label">
              Nội dung vi phạm / Khen thưởng
            </label>
            <div className="input-field">
              <input
                id="point-content"
                type="text"
                placeholder="Ví dụ: Hăng hái xây dựng bài…"
                value={pointForm.content}
                onChange={(e) =>
                  setPointForm({ ...pointForm, content: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="point-value" className="input-label">
              Số điểm (+ cộng, - trừ)
            </label>
            <div className="input-field">
              <input
                id="point-value"
                type="text"
                inputMode="numeric"
                className="font-mono font-semibold"
                placeholder="Ví dụ: 10 hoặc -5"
                value={pointForm.points === 0 ? "" : pointForm.points}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "" || val === "-" || !isNaN(Number(val))) {
                    setPointForm({ ...pointForm, points: val });
                  }
                }}
              />
              <span className="text-xs font-medium text-[var(--ink-3)] shrink-0">
                Điểm
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="secondary"
              disabled={isSubmitting}
              onClick={() => {
                setShowPointModal(false);
                setPointForm({ content: "", points: 0 });
              }}
            >
              Hủy bỏ
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Xác nhận ghi
            </Button>
          </div>
        </form>
      </Modal>

      {/* Rules Modal */}
      <Modal
        isOpen={showRulesModal}
        onClose={() => setShowRulesModal(false)}
        title="Nội quy thi đua lớp học"
        size="md"
      >
        <div className="space-y-3 text-sm text-[var(--ink-2)] leading-relaxed">
          <p>
            Điểm thi đua được tính theo từng tuần và tổng hợp theo tháng để ghi
            nhận tinh thần học tập, kỷ luật và đóng góp của từng tổ.
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Đi học đúng giờ, tích cực phát biểu, tham gia hoạt động lớp được cộng điểm thưởng.</li>
            <li>Đi muộn, vắng không phép hoặc vi phạm nội quy lớp học sẽ bị trừ điểm tương ứng.</li>
            <li>Ban cán sự lớp chịu trách nhiệm ghi nhận minh bạch và công khai trong bảng lịch sử.</li>
          </ul>
          <div className="flex justify-end pt-3">
            <Button variant="primary" size="sm" onClick={() => setShowRulesModal(false)}>
              Đã hiểu
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Group Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setGroupToDelete(null);
        }}
        title="Xóa tổ thi đua"
        size="sm"
      >
        <div className="space-y-4">
          <div className="alert alert-danger items-start">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="text-xs font-medium">
              Hành động này sẽ xóa toàn bộ điểm số của tổ vĩnh viễn. Hãy kiểm
              tra kỹ trước khi xác nhận.
            </span>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {groups.map((group) => {
              const isSelected = groupToDelete === group.id;
              return (
                <label
                  key={group.id}
                  className={`flex items-center gap-3 p-3 rounded-[var(--r-lg)] border cursor-pointer transition-colors ${
                    isSelected
                      ? "border-[var(--red-border)] bg-[var(--red-fill)]"
                      : "border-[var(--rule)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-2)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="groupDelete"
                    checked={isSelected}
                    onChange={() => setGroupToDelete(group.id)}
                    className="w-4 h-4 accent-[var(--red)] cursor-pointer"
                  />
                  <span
                    className={`text-sm font-medium ${
                      isSelected ? "text-[var(--red-text)]" : "text-[var(--ink-1)]"
                    }`}
                  >
                    {group.name}
                  </span>
                </label>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button
              variant="secondary"
              onClick={() => {
                setShowDeleteModal(false);
                setGroupToDelete(null);
              }}
            >
              Hủy bỏ
            </Button>
            <Button
              variant="danger"
              disabled={!groupToDelete}
              onClick={async () => {
                if (!groupToDelete) return;
                const isSuccess = await removeGroup(groupToDelete);
                if (isSuccess) {
                  showToast("Đã xóa tổ thành công!", ToastType.SUCCESS);
                  setShowDeleteModal(false);
                  setGroupToDelete(null);
                  if (selectedTeam === groupToDelete) {
                    setSelectedTeam(groups[0]?.id || 1);
                  }
                } else {
                  showToast(
                    "Xóa tổ thất bại, vui lòng thử lại.",
                    ToastType.ERROR,
                  );
                }
              }}
            >
              Xác nhận xóa
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
