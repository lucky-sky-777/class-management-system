import { useState } from "react";
import { useParams } from "react-router-dom";
import { Button, Checkbox, Icons, Select, UIInput } from "@/components/lg";
import { useEmulation } from "@features/emulation/hooks/useEmulation";
import { RankingTable } from "@features/emulation/pages/RankingTable";
import { HistoryTable } from "@features/emulation/pages/HistoryTable";
import { GroupSidebar } from "@features/emulation/pages/GroupSidebar";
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

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<number | null>(null);
  const showToast = useToastStore((state) => state.showToast);

  if (isLoading || !data) {
    return (
      <div className="flex min-h-[20rem] flex-col items-center justify-center gap-2 text-ink-2">
        <div className="size-6 animate-spin rounded-pill border-2 border-hairline-strong border-t-accent-strong" />
        <p className="text-ui-callout">Đang tải thi đua...</p>
      </div>
    );
  }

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
      const result = await addPoint(selectedTeam, pointForm.content, pointsToSubmit);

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
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <span className="text-ui-subhead text-ink-2">Tuần:</span>
          <div className="w-64 sm:w-72">
            <Select
              aria-label="Chọn tuần thi đua"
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
                  Tuần {w.week} ({w.formatted_start_at} - {w.formatted_end_at})
                  {w.is_current_week ? " · Hiện tại" : ""}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <Button type="button" variant="secondary" size="ui">
          Nội quy thi đua
        </Button>
      </div>

      <div className="grid grid-cols-1 items-start gap-app-gap lg:grid-cols-4">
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

      <div className="grid grid-cols-1 gap-app-gap md:grid-cols-2">
        <RankingTable title="Xếp hạng tuần" rows={data.weeklyRanking} />
        <RankingTable title="Xếp hạng tháng" rows={data.monthlyRanking} />
      </div>

      <Modal
        isOpen={showPointModal}
        onClose={() => {
          setShowPointModal(false);
          setPointForm({ content: "", points: 0 });
        }}
        title={`Ghi điểm Tổ ${selectedTeam}`}
        footer={
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="ui"
              disabled={isSubmitting}
              onClick={() => {
                setShowPointModal(false);
                setPointForm({ content: "", points: 0 });
              }}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="accent"
              size="ui"
              disabled={isSubmitting}
              onClick={handleSubmitPoint}
            >
              {isSubmitting ? "Đang lưu..." : "Xác nhận ghi"}
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="emu-content" className="text-ui-subhead text-ink-2">
              Nội dung vi phạm / Khen thưởng
            </label>
            <UIInput
              id="emu-content"
              type="text"
              placeholder="Ví dụ: Hăng hái xây dựng bài..."
              value={pointForm.content}
              onChange={(e) =>
                setPointForm({ ...pointForm, content: e.target.value })
              }
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="emu-points" className="text-ui-subhead text-ink-2">
              Số điểm (+ cộng, - trừ)
            </label>
            <UIInput
              id="emu-points"
              type="text"
              placeholder="Nhập ví dụ: 10 hoặc -5"
              value={pointForm.points === 0 ? "" : pointForm.points}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "" || val === "-" || !isNaN(Number(val))) {
                  setPointForm({ ...pointForm, points: val });
                }
              }}
              onKeyDown={(e) => e.key === "Enter" && handleSubmitPoint()}
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setGroupToDelete(null);
        }}
        title="Xóa tổ chỉ định"
        footer={
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="ui"
              onClick={() => {
                setShowDeleteModal(false);
                setGroupToDelete(null);
              }}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="ui"
              disabled={!groupToDelete}
              onClick={async () => {
                if (!groupToDelete) return;
                const toast = useToastStore.getState().showToast;
                const isSuccess = await removeGroup(groupToDelete);
                if (isSuccess) {
                  toast("Đã xóa tổ thành công!", ToastType.SUCCESS);
                  setShowDeleteModal(false);
                  setGroupToDelete(null);
                  if (selectedTeam === groupToDelete) {
                    setSelectedTeam(groups[0]?.id || 1);
                  }
                } else {
                  toast("Xóa tổ thất bại, vui lòng thử lại.", ToastType.ERROR);
                }
              }}
            >
              Xác nhận xóa
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-2 rounded-ui-control bg-danger/10 px-3 py-2.5 text-ui-callout text-danger-text">
            <Icons.Warning size={16} className="mt-0.5 shrink-0" />
            <span>
              Hành động này sẽ xóa toàn bộ điểm số của tổ vĩnh viễn. Hãy kiểm tra thật
              kỹ trước khi xác nhận.
            </span>
          </div>

          <div className="max-h-60 divide-y divide-hairline overflow-y-auto rounded-ui-card border border-hairline bg-surface-2/50">
            {groups.map((group) => (
              <div key={group.id} className="px-3.5 py-2.5">
                <Checkbox
                  shape="radio"
                  checked={groupToDelete === group.id}
                  onChange={() => setGroupToDelete(group.id)}
                  label={group.name}
                />
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
};
