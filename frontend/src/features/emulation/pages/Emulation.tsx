import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import * as Icons from "@/components/lg/icons";
import { useEmulation } from "@features/emulation/hooks/useEmulation";
import { RankingTable } from "@features/emulation/components/RankingTable";
import { HistoryTable } from "@features/emulation/components/HistoryTable";
import { GroupSidebar } from "@features/emulation/components/GroupSidebar";
import {
  Button,
  FormField,
  Input,
  LoadingState,
  Modal,
  PageHeader,
  Select,
} from "@shared/components/ui";
import type { WeekItem } from "@features/emulation/types";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

export const Emulation = () => {
  const { classId } = useParams<{ classId: string }>();
  const showToast = useToastStore((state) => state.showToast);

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

  const [selectedTeamState, setSelectedTeamState] = useState<number | null>(null);
  const [showPointModal, setShowPointModal] = useState(false);
  const [pointForm, setPointForm] = useState<{ content: string; points: string }>({
    content: "",
    points: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<number | null>(null);
  const [isDeletingGroup, setIsDeletingGroup] = useState(false);

  const selectedGroup = useMemo(() => {
    if (selectedTeamState !== null) {
      const match = groups.find((g) => g.id === selectedTeamState);
      if (match) return match;
    }
    return groups[0] ?? null;
  }, [groups, selectedTeamState]);

  const selectedTeam = selectedGroup?.id ?? 0;
  const selectedTeamName =
    selectedGroup?.name || (selectedTeam ? `Tổ ${selectedTeam}` : "Tổ");

  const groupNameMap = useMemo(() => {
    const map = new Map<number, string>();
    for (const g of groups) {
      map.set(g.id, g.name);
    }
    return map;
  }, [groups]);

  const weeklyPointsMap = useMemo(() => {
    const map = new Map<number, number>();
    for (const row of data?.weeklyRanking || []) {
      map.set(row.teamId, row.points);
    }
    return map;
  }, [data?.weeklyRanking]);

  if (isLoading || !data) {
    return <LoadingState size="lg" label="Đang tải dữ liệu thi đua…" />;
  }

  const handleSubmitPoint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeam) return;

    const pointsToSubmit = Number(pointForm.points);
    if (!pointForm.content.trim()) {
      showToast("Vui lòng nhập nội dung ghi điểm.", ToastType.WARNING);
      return;
    }
    if (Number.isNaN(pointsToSubmit) || pointsToSubmit === 0) {
      showToast("Số điểm không hợp lệ.", ToastType.ERROR);
      return;
    }

    try {
      setIsSubmitting(true);
      const result = await addPoint(
        selectedTeam,
        pointForm.content.trim(),
        pointsToSubmit,
      );

      if (result.success) {
        setShowPointModal(false);
        setPointForm({ content: "", points: "" });
        showToast(
          `Đã ghi ${pointsToSubmit > 0 ? `+${pointsToSubmit}` : pointsToSubmit} điểm cho ${selectedTeamName}.`,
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

  const handleConfirmDeleteGroup = async () => {
    if (!groupToDelete) return;
    setIsDeletingGroup(true);
    try {
      const isSuccess = await removeGroup(groupToDelete);
      if (isSuccess) {
        showToast("Đã xóa tổ thành công.", ToastType.SUCCESS);
        if (selectedTeamState === groupToDelete) {
          setSelectedTeamState(null);
        }
        setShowDeleteModal(false);
        setGroupToDelete(null);
      } else {
        showToast("Xóa tổ thất bại, vui lòng thử lại.", ToastType.ERROR);
      }
    } finally {
      setIsDeletingGroup(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Thi đua lớp học"
        description="Theo dõi điểm cộng trừ theo tổ và bảng xếp hạng tuần, tháng."
        actions={
          <>
            <Select
              aria-label="Chọn tuần học"
              wrapperClassName="w-full sm:w-64 shrink-0"
              value={filters.startDate}
              onChange={(e) => {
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
            </Select>
            <Button
              variant="primary"
              size="sm"
              disabled={!selectedTeam}
              onClick={() => setShowPointModal(true)}
              leftIcon={<Icons.Plus size={15} />}
            >
              Ghi điểm
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <GroupSidebar
            classId={classId!}
            groups={groups}
            selectedTeam={selectedTeam}
            weeklyPointsMap={weeklyPointsMap}
            setSelectedTeam={setSelectedTeamState}
            addGroup={addGroup}
            editGroup={editGroup}
            setShowDeleteModal={setShowDeleteModal}
            fetchGroupMembers={fetchGroupMembers}
            fetchUngroupedMembers={fetchUngroupedMembers}
            addMemberToGroup={addMemberToGroup}
            removeMemberFromGroup={removeMemberFromGroup}
          />
        </div>

        <div className="space-y-5 lg:col-span-9">
          <HistoryTable
            selectedTeam={selectedTeam}
            selectedTeamName={selectedTeamName}
            history={data.history}
            onOpenPointModal={() => setShowPointModal(true)}
          />

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <RankingTable
              title="Xếp hạng tuần"
              rows={data.weeklyRanking}
              groupNameMap={groupNameMap}
            />
            <RankingTable
              title="Xếp hạng tháng"
              rows={data.monthlyRanking}
              groupNameMap={groupNameMap}
            />
          </div>
        </div>
      </div>

      <Modal
        isOpen={showPointModal}
        onClose={
          isSubmitting
            ? () => {}
            : () => {
                setShowPointModal(false);
                setPointForm({ content: "", points: "" });
              }
        }
        closeOnBackdrop={!isSubmitting}
        size="sm"
        mobileSheet
        title={`Ghi điểm — ${selectedTeamName}`}
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={isSubmitting}
              onClick={() => {
                setShowPointModal(false);
                setPointForm({ content: "", points: "" });
              }}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              form="add-point-form"
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
              loadingText="Đang lưu…"
            >
              Xác nhận ghi
            </Button>
          </div>
        }
      >
        <form id="add-point-form" onSubmit={handleSubmitPoint} className="space-y-4">
          <FormField label="Nội dung vi phạm / khen thưởng" required>
            {(fieldProps) => (
              <Input
                {...fieldProps}
                type="text"
                data-autofocus
                placeholder="Ví dụ: Hăng hái xây dựng bài…"
                value={pointForm.content}
                onChange={(e) =>
                  setPointForm((prev) => ({ ...prev, content: e.target.value }))
                }
                required
              />
            )}
          </FormField>

          <FormField
            label="Số điểm (+ cộng, - trừ)"
            required
            helper="Nhập số dương để cộng điểm hoặc số âm để trừ điểm."
          >
            {(fieldProps) => (
              <Input
                {...fieldProps}
                type="text"
                inputMode="numeric"
                placeholder="Ví dụ: 10 hoặc -5"
                value={pointForm.points}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "" || val === "-" || !Number.isNaN(Number(val))) {
                    setPointForm((prev) => ({ ...prev, points: val }));
                  }
                }}
                className="tabular-nums"
                rightElement={
                  <span className="text-xs text-ink-3">điểm</span>
                }
                required
              />
            )}
          </FormField>
        </form>
      </Modal>

      <Modal
        isOpen={showDeleteModal}
        onClose={
          isDeletingGroup
            ? () => {}
            : () => {
                setShowDeleteModal(false);
                setGroupToDelete(null);
              }
        }
        closeOnBackdrop={!isDeletingGroup}
        size="sm"
        mobileSheet
        title="Xóa tổ thi đua"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={isDeletingGroup}
              onClick={() => {
                setShowDeleteModal(false);
                setGroupToDelete(null);
              }}
            >
              Hủy
            </Button>
            <Button
              variant="dangerSolid"
              size="sm"
              disabled={!groupToDelete}
              isLoading={isDeletingGroup}
              loadingText="Đang xóa…"
              onClick={handleConfirmDeleteGroup}
            >
              Xác nhận xóa
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex items-start gap-2 rounded-lg border border-danger/20 bg-danger/10 px-3 py-2.5 text-xs text-danger-text">
            <Icons.Warning size={15} className="mt-0.5 shrink-0" />
            <span>
              Hành động này sẽ xóa toàn bộ điểm số của tổ đã chọn vĩnh viễn.
            </span>
          </div>

          <fieldset className="custom-scrollbar max-h-60 space-y-2 overflow-y-auto">
            <legend className="sr-only">Chọn tổ cần xóa</legend>
            {groups.map((group) => {
              const isSelected = groupToDelete === group.id;
              return (
                <label
                  key={group.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors duration-fast ${
                    isSelected
                      ? "border-danger/30 bg-danger/10 text-danger-text"
                      : "border-hairline bg-surface-2/60 text-ink hover:bg-surface-2"
                  }`}
                >
                  <input
                    type="radio"
                    name="groupDelete"
                    checked={isSelected}
                    onChange={() => setGroupToDelete(group.id)}
                    className="size-4 cursor-pointer accent-danger-text"
                  />
                  <span className="text-sm font-medium">{group.name}</span>
                </label>
              );
            })}
          </fieldset>
        </div>
      </Modal>
    </div>
  );
};
