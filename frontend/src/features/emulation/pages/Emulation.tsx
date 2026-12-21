import { useState } from "react";
import { useParams } from "react-router-dom";
import { useEmulation } from "@features/emulation/hooks/useEmulation";
import { RankingTable } from "@features/emulation/components/RankingTable";
import { HistoryTable } from "@features/emulation/components/HistoryTable";
import { GroupSidebar } from "@features/emulation/components/GroupSidebar";
import { Modal } from "@shared/components/ui/Modal";
import { Button } from "@shared/components/ui/Button";
import { Input } from "@shared/components/ui/Input";
import { LoadingPanel } from "@shared/components/ui/States";
import type { WeekItem } from "@features/emulation/types";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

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
  const [pointForm, setPointForm] = useState<{
    content: string;
    points: number | string;
  }>({ content: "", points: 0 });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<number | null>(null);
  const showToast = useToastStore((state) => state.showToast);

  if (isLoading || !data) {
    return <LoadingPanel label="Đang tải thi đua…" />;
  }

  const handleSubmitPoint = async () => {
    const pointsToSubmit = Number(pointForm.points);
    if (!pointForm.content.trim()) {
      showToast("Vui lòng nhập nội dung.", ToastType.WARNING);
      return;
    }
    if (isNaN(pointsToSubmit) || pointsToSubmit === 0) {
      showToast("Số điểm không hợp lệ.", ToastType.ERROR);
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
          `Đã ghi ${pointsToSubmit} điểm cho Tổ ${selectedTeam}.`,
          ToastType.SUCCESS,
        );
      } else {
        showToast("Ghi điểm thất bại. Vui lòng thử lại.", ToastType.ERROR);
      }
    } catch (error) {
      console.error("Lỗi nhập điểm:", error);
      showToast("Đã có lỗi xảy ra khi ghi điểm.", ToastType.ERROR);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--ink-1)]">
            Thi đua
          </h1>
          <p className="text-[13px] text-[var(--ink-3)] mt-0.5">
            Theo dõi điểm cộng trừ và bảng xếp hạng theo tuần, tháng
          </p>
        </div>

        <label className="inline-flex items-center gap-2 bg-[var(--bg-surface)] px-3.5 h-9 rounded-full border border-[var(--rule-md)]">
          <span className="text-xs font-medium text-[var(--ink-3)]">Tuần</span>
          <select
            aria-label="Chọn tuần thi đua"
            className="text-[13px] font-medium bg-transparent text-[var(--ink-1)] border-0 p-0 cursor-pointer outline-none"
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
              <option
                key={w.week}
                value={w.start_at}
                className="bg-[var(--bg-surface)] text-[var(--ink-1)]"
              >
                Tuần {w.week} ({w.formatted_start_at} - {w.formatted_end_at})
                {w.is_current_week ? " · Hiện tại" : ""}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 items-start">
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

        <div className="lg:col-span-3">
          <HistoryTable
            selectedTeam={selectedTeam}
            history={data.history}
            onOpenPointModal={() => setShowPointModal(true)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <RankingTable title="Xếp hạng tuần" rows={data.weeklyRanking} />
        <RankingTable title="Xếp hạng tháng" rows={data.monthlyRanking} />
      </div>

      <Modal
        isOpen={showPointModal}
        onClose={() => {
          setShowPointModal(false);
          setPointForm({ content: "", points: 0 });
        }}
        size="sm"
        title={`Ghi điểm Tổ ${selectedTeam}`}
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              disabled={isSubmitting}
              onClick={() => {
                setShowPointModal(false);
                setPointForm({ content: "", points: 0 });
              }}
            >
              Hủy bỏ
            </Button>
            <Button
              variant="accent"
              size="sm"
              disabled={isSubmitting}
              isLoading={isSubmitting}
              onClick={() => void handleSubmitPoint()}
            >
              {isSubmitting ? "Đang ghi…" : "Xác nhận ghi"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Nội dung vi phạm / khen thưởng"
            placeholder="VD: Hăng hái xây dựng bài…"
            value={pointForm.content}
            onChange={(e) =>
              setPointForm({ ...pointForm, content: e.target.value })
            }
          />

          <Input
            label="Số điểm (+ cộng, - trừ)"
            placeholder="VD: 10 hoặc -5"
            className="tabular-nums font-medium"
            value={pointForm.points === 0 ? "" : pointForm.points}
            onChange={(e) => {
              const val = e.target.value;
              if (val === "" || val === "-" || !isNaN(Number(val))) {
                setPointForm({ ...pointForm, points: val });
              }
            }}
            onKeyDown={(e) => e.key === "Enter" && void handleSubmitPoint()}
          />
        </div>
      </Modal>

      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setGroupToDelete(null);
        }}
        size="sm"
        title="Xóa tổ chỉ định"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setShowDeleteModal(false);
                setGroupToDelete(null);
              }}
            >
              Hủy bỏ
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={!groupToDelete}
              onClick={async () => {
                if (!groupToDelete) return;
                const isSuccess = await removeGroup(groupToDelete);
                if (isSuccess) {
                  showToast("Đã xóa tổ thành công.", ToastType.SUCCESS);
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
          </>
        }
      >
        <div className="space-y-4">
          <div className="bg-[var(--red-fill)] text-[var(--red-text)] text-xs p-3.5 rounded-xl border border-[var(--red-border)] leading-5">
            Hành động này sẽ xóa toàn bộ điểm số của tổ vĩnh viễn. Hãy kiểm tra
            kỹ trước khi xác nhận.
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {groups.map((group) => {
              const isSelected = groupToDelete === group.id;
              return (
                <label
                  key={group.id}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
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
                    className={`text-[13px] font-medium ${
                      isSelected ? "text-[var(--red-text)]" : "text-[var(--ink-1)]"
                    }`}
                  >
                    {group.name}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </Modal>
    </div>
  );
};
