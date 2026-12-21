import { useState } from "react";
import { useParams } from "react-router-dom";
import { useEmulation } from "@features/emulation/hooks/useEmulation";
import { RankingTable } from "@features/emulation/components/RankingTable";
import { HistoryTable } from "@features/emulation/components/HistoryTable";
import { GroupSidebar } from "@features/emulation/components/GroupSidebar";
import { Modal } from "@shared/components/ui/Modal";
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
    // canEdit,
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
  }>({
    content: "",
    points: 0,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State quản lý xóa tổ
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<number | null>(null);
  const showToast = useToastStore((state) => state.showToast);

  // Early Return kiểm tra đang tải dữ liệu
  if (isLoading || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <div className="animate-spin rounded-full h-7 w-7 border-2 border-[var(--rule-md)] border-t-[var(--accent)]" />
        <p className="text-[var(--ink-2)] text-[13px] font-medium">Đang tải thi đua...</p>
      </div>
    );
  }

  // Hàm xử lý ghi điểm
  const handleSubmitPoint = async () => {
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
      {/* THANH BỘ LỌC VÀ TIỆN ÍCH */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="flex items-center gap-2.5 bg-[var(--bg-surface)] px-3 py-2 rounded-[var(--r-control)] border border-[var(--rule)]">
          <span className="text-[12px] text-[var(--ink-3)] font-medium">
            Tuần:
          </span>
          <select
            aria-label="Chọn tuần học"
            className="text-[13px] font-medium bg-transparent text-[var(--ink-1)] border-none p-0 cursor-pointer outline-none"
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
        </div>

        <button
          type="button"
          className="btn-ui btn-ui-secondary btn-ui-sm"
        >
          Nội quy thi đua
        </button>
      </div>

      {/* KHU VỰC SIDEBAR VÀ LỊCH SỬ BẢNG ĐIỂM */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <div className="lg:col-span-1">
          <GroupSidebar
            classId={classId!}
            groups={groups}
            selectedTeam={selectedTeam}
            setSelectedTeam={setSelectedTeam}
            // canEdit={canEdit}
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
            // canEdit={canEdit}
            onOpenPointModal={() => setShowPointModal(true)}
          />
        </div>
      </div>

      {/* KHU VỰC BẢNG XẾP HẠNG THI ĐUA */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <RankingTable title="Xếp hạng tuần" rows={data.weeklyRanking} />
        <RankingTable title="Xếp hạng tháng" rows={data.monthlyRanking} />
      </div>

      {/* MODAL GHI ĐIỂM */}
      <Modal
        isOpen={showPointModal}
        onClose={() => {
          setShowPointModal(false);
          setPointForm({ content: "", points: 0 });
        }}
        title={`Ghi điểm Tổ ${selectedTeam}`}
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="point-content" className="label-ui">
              Nội dung vi phạm / khen thưởng
            </label>
            <input
              id="point-content"
              type="text"
              className="input-ui"
              placeholder="Ví dụ: Hăng hái xây dựng bài..."
              value={pointForm.content}
              onChange={(e) =>
                setPointForm({ ...pointForm, content: e.target.value })
              }
            />
          </div>

          <div>
            <label htmlFor="point-value" className="label-ui">
              Số điểm (+ cộng, - trừ)
            </label>
            <div className="relative">
              <input
                id="point-value"
                type="text"
                className="input-ui pr-14 font-medium tabular-nums"
                placeholder="Ví dụ: 10 hoặc -5"
                value={pointForm.points === 0 ? "" : pointForm.points}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "" || val === "-" || !isNaN(Number(val))) {
                    setPointForm({ ...pointForm, points: val });
                  }
                }}
                onKeyDown={(e) => e.key === "Enter" && handleSubmitPoint()}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-[var(--ink-3)]">
                điểm
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--rule)]">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setShowPointModal(false);
                setPointForm({ content: "", points: 0 });
              }}
              className="btn-ui btn-ui-secondary"
            >
              Hủy
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmitPoint}
              className="btn-ui btn-ui-primary"
            >
              Xác nhận ghi
            </button>
          </div>
        </div>
      </Modal>

      {/* MODAL XÓA TỔ THI ĐUA */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setGroupToDelete(null);
        }}
        title="Xóa Tổ Chỉ Định"
      >
        <div className="space-y-5 p-1">
          <div className="bg-[var(--red-fill)] text-[var(--red-text)] text-xs p-4 rounded-xl border border-[var(--red-border)] font-semibold flex gap-2.5 leading-relaxed">
            <span className="flex-shrink-0 text-sm">⚠️</span>
            <span>
              Hành động này sẽ xóa toàn bộ điểm số của tổ vĩnh viễn. Hãy kiểm
              tra thật kỹ trước khi xác nhận!
            </span>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1 no-scrollbar">
            {groups.map((group) => {
              const isSelected = groupToDelete === group.id;
              return (
                <label
                  key={group.id}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all duration-150 ${
                    isSelected
                      ? "border-[var(--red-border)] bg-[var(--red-fill)] shadow-xs"
                      : "border-[var(--rule)] bg-surface hover:bg-[var(--bg-surface-2)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="groupDelete"
                    checked={isSelected}
                    onChange={() => setGroupToDelete(group.id)}
                    className="w-4 h-4 accent-[var(--red-text)] cursor-pointer"
                  />
                  <span
                    className={`text-xs font-bold ${isSelected ? "text-[var(--red-text)]" : "text-[var(--ink-1)]"}`}
                  >
                    {group.name}
                  </span>
                </label>
              );
            })}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--rule)]">
            <button
              type="button"
              onClick={() => {
                setShowDeleteModal(false);
                setGroupToDelete(null);
              }}
              className="btn-ui btn-ui-secondary"
            >
              Hủy
            </button>
            <button
              type="button"
              disabled={!groupToDelete}
              onClick={async () => {
                if (!groupToDelete) return;

                const showToast = useToastStore.getState().showToast;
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
              className="btn-ui btn-ui-danger"
            >
              Xác nhận xóa
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
