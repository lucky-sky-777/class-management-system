import { useState } from "react";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";
import {
  Avatar,
  Button,
  Card,
  ConfirmModal,
  LoadingState,
  Modal,
  Select,
} from "@shared/components/ui";
import type { GroupItem, GroupMember } from "@features/emulation/types";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

function formatJoinedDate(raw?: string): string {
  if (!raw) return "—";
  const d = new Date(raw);
  if (!Number.isNaN(d.getTime())) {
    return new Intl.DateTimeFormat("vi-VN").format(d);
  }
  const parts = raw.split(",");
  return (parts[1] ?? raw).trim();
}

export const GroupSidebar = ({
  groups,
  selectedTeam,
  weeklyPointsMap,
  setSelectedTeam,
  addGroup,
  editGroup,
  setShowDeleteModal,
  fetchGroupMembers,
  fetchUngroupedMembers,
  addMemberToGroup,
  removeMemberFromGroup,
}: {
  classId: string;
  groups: GroupItem[];
  selectedTeam: number;
  weeklyPointsMap?: Map<number, number>;
  setSelectedTeam: (id: number) => void;
  addGroup: () => void;
  editGroup: (id: number, name: string) => Promise<boolean>;
  setShowDeleteModal: (show: boolean) => void;
  fetchGroupMembers: (groupId: number) => Promise<GroupMember[]>;
  fetchUngroupedMembers: () => Promise<GroupMember[]>;
  addMemberToGroup: (groupId: number, userId: string) => Promise<boolean>;
  removeMemberFromGroup: (groupId: number, userId: string) => Promise<boolean>;
}) => {
  const showToast = useToastStore((state) => state.showToast);

  const [editingGroupId, setEditingGroupId] = useState<number | null>(null);
  const [editGroupName, setEditGroupName] = useState("");

  const [showMemberModal, setShowMemberModal] = useState(false);
  const [activeGroup, setActiveGroup] = useState<GroupItem | null>(null);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [availableMembers, setAvailableMembers] = useState<GroupMember[]>([]);
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);
  const [newUserId, setNewUserId] = useState("");

  const [confirmDelete, setConfirmDelete] = useState<{
    isOpen: boolean;
    userId: string | null;
    name: string;
  }>({ isOpen: false, userId: null, name: "" });
  const [isRemoving, setIsRemoving] = useState(false);

  const handleSaveGroupName = async (id: number) => {
    const trimmed = editGroupName.trim();
    if (!trimmed) {
      showToast("Tên tổ không được để trống.", ToastType.WARNING);
      return;
    }

    try {
      const ok = await editGroup(id, trimmed);
      if (ok) {
        showToast("Đã đổi tên tổ thành công.", ToastType.SUCCESS);
        setEditingGroupId(null);
      } else {
        showToast("Không thể cập nhật tên tổ.", ToastType.ERROR);
      }
    } catch {
      showToast("Đã có lỗi xảy ra.", ToastType.ERROR);
    }
  };

  const handleOpenMembers = async (group: GroupItem) => {
    setActiveGroup(group);
    setShowMemberModal(true);
    setIsLoadingMembers(true);
    try {
      const [groupMembers, ungrouped] = await Promise.all([
        fetchGroupMembers(group.id),
        fetchUngroupedMembers(),
      ]);
      setMembers(groupMembers);
      setAvailableMembers(ungrouped);
    } catch (error) {
      console.error("Lỗi tải dữ liệu thành viên:", error);
    } finally {
      setIsLoadingMembers(false);
    }
  };

  const handleAddMember = async () => {
    if (!activeGroup?.id || !newUserId) {
      showToast("Vui lòng chọn học sinh.", ToastType.WARNING);
      return;
    }
    try {
      const ok = await addMemberToGroup(activeGroup.id, newUserId);
      if (ok) {
        setNewUserId("");
        showToast("Đã thêm thành viên vào tổ.", ToastType.SUCCESS);
        const [groupMembers, ungrouped] = await Promise.all([
          fetchGroupMembers(activeGroup.id),
          fetchUngroupedMembers(),
        ]);
        setMembers(groupMembers);
        setAvailableMembers(ungrouped);
      } else {
        showToast("Lỗi khi thêm thành viên.", ToastType.ERROR);
      }
    } catch {
      showToast("Có lỗi xảy ra khi thêm.", ToastType.ERROR);
    }
  };

  const executeRemoveMember = async () => {
    if (!confirmDelete.userId || !activeGroup?.id) return;
    setIsRemoving(true);
    try {
      const ok = await removeMemberFromGroup(
        activeGroup.id,
        confirmDelete.userId,
      );
      if (ok) {
        showToast("Đã xóa thành viên khỏi tổ.", ToastType.SUCCESS);
        setMembers((prev) =>
          prev.filter(
            (m) => String(m.user_id || m.id) !== String(confirmDelete.userId),
          ),
        );
        const ungrouped = await fetchUngroupedMembers();
        setAvailableMembers(ungrouped);
      } else {
        showToast("Lỗi khi xóa thành viên.", ToastType.ERROR);
      }
    } catch {
      showToast("Có lỗi xảy ra.", ToastType.ERROR);
    } finally {
      setIsRemoving(false);
      setConfirmDelete({ isOpen: false, userId: null, name: "" });
    }
  };

  const attendanceDotColor = (status?: string) => {
    if (status === "PRESENT") return "bg-success";
    if (status === "ABSENT_EXCUSED") return "bg-warning";
    if (status === "LATE") return "bg-info";
    return "bg-danger";
  };

  return (
    <Card>
      <div className="flex items-center justify-between border-b border-hairline px-3.5 py-2.5">
        <span className="text-xs font-semibold text-ink">
          Danh sách tổ ({groups.length})
        </span>

        <div className="inline-flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            aria-label="Xóa tổ"
            title="Xóa tổ"
            className="cm-hit grid size-7 cursor-pointer place-items-center rounded-md text-ink-3 hover:bg-danger/10 hover:text-danger-text"
          >
            <Icons.Minus size={14} />
          </button>
          <button
            type="button"
            onClick={addGroup}
            aria-label="Thêm tổ mới"
            title="Thêm tổ mới"
            className="cm-hit grid size-7 cursor-pointer place-items-center rounded-md text-ink-3 hover:bg-surface-2 hover:text-ink"
          >
            <Icons.Plus size={14} />
          </button>
        </div>
      </div>

      <nav
        aria-label="Danh sách tổ thi đua"
        className="no-scrollbar flex flex-row gap-1 overflow-x-auto p-1.5 lg:flex-col lg:overflow-x-visible"
      >
        {groups.map((group) => {
          const isSelected = selectedTeam === group.id;
          const isEditing = editingGroupId === group.id;
          const weekPts = weeklyPointsMap?.get(group.id);

          return (
            <div
              key={group.id}
              className={cn(
                "group flex shrink-0 items-center justify-between gap-2 rounded-lg px-2.5 py-2 transition-colors duration-fast lg:shrink",
                isSelected
                  ? "bg-accent/10 text-accent-strong"
                  : "text-ink-2 hover:bg-surface-2 hover:text-ink",
              )}
            >
              {isEditing ? (
                <div className="flex min-w-40 flex-1 items-center gap-1">
                  <input
                    autoFocus
                    aria-label="Tên tổ mới"
                    className="h-7 min-w-0 flex-1 rounded-md border border-accent-strong bg-surface px-2 text-xs text-ink outline-none"
                    value={editGroupName}
                    onChange={(e) => setEditGroupName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveGroupName(group.id);
                      if (e.key === "Escape") setEditingGroupId(null);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveGroupName(group.id)}
                    aria-label="Lưu tên tổ"
                    className="grid size-6 shrink-0 cursor-pointer place-items-center rounded text-success-text hover:bg-success/10"
                  >
                    <Icons.Check size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingGroupId(null)}
                    aria-label="Hủy đổi tên"
                    className="grid size-6 shrink-0 cursor-pointer place-items-center rounded text-danger-text hover:bg-danger/10"
                  >
                    <Icons.X size={14} />
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setSelectedTeam(group.id)}
                    aria-pressed={isSelected}
                    className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 text-left"
                  >
                    <span className="truncate text-sm font-medium">
                      {group.name}
                    </span>
                    {typeof weekPts === "number" && (
                      <span
                        className={cn(
                          "shrink-0 rounded px-1.5 py-0.5 text-[11px] font-medium tabular-nums",
                          isSelected
                            ? "bg-accent/15 text-accent-strong"
                            : "bg-surface-2 text-ink-3",
                        )}
                      >
                        {weekPts}đ
                      </span>
                    )}
                  </button>

                  <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity duration-fast lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100">
                    <button
                      type="button"
                      onClick={() => handleOpenMembers(group)}
                      aria-label={`Thành viên của ${group.name}`}
                      title="Thành viên tổ"
                      className="grid size-6 cursor-pointer place-items-center rounded text-ink-3 hover:bg-surface hover:text-ink"
                    >
                      <Icons.Users size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGroupId(group.id);
                        setEditGroupName(group.name);
                      }}
                      aria-label={`Đổi tên ${group.name}`}
                      title="Đổi tên tổ"
                      className="grid size-6 cursor-pointer place-items-center rounded text-ink-3 hover:bg-surface hover:text-ink"
                    >
                      <Icons.Edit size={13} />
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </nav>

      <Modal
        isOpen={showMemberModal}
        onClose={() => setShowMemberModal(false)}
        size="md"
        mobileSheet
        title={activeGroup?.name || "Thành viên tổ"}
      >
        <div className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Select
              aria-label="Chọn học sinh để thêm vào tổ"
              value={newUserId}
              onChange={(e) => setNewUserId(e.target.value)}
              wrapperClassName="flex-1"
            >
              <option value="">Chọn học sinh…</option>
              {availableMembers.map((m) => (
                <option key={m.user_id || m.id} value={m.user_id || m.id}>
                  {m.user_display_name || m.display_name || "Học sinh"}
                </option>
              ))}
            </Select>
            <Button
              variant="primary"
              disabled={!newUserId}
              onClick={handleAddMember}
              leftIcon={<Icons.Plus size={15} />}
            >
              Thêm
            </Button>
          </div>

          {isLoadingMembers ? (
            <LoadingState size="sm" label="Đang tải thành viên…" />
          ) : members.length === 0 ? (
            <p className="py-8 text-center text-xs text-ink-3">
              Chưa có thành viên nào trong tổ này.
            </p>
          ) : (
            <ul className="divide-y divide-hairline overflow-hidden rounded-lg border border-hairline">
              {members.map((m) => {
                const studentName =
                  m.user_display_name || m.display_name || m.full_name || "Học sinh";
                const memberId = String(m.user_id || m.id || "");
                return (
                  <li
                    key={memberId}
                    className="flex items-center justify-between gap-3 bg-surface px-3.5 py-2.5"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="relative shrink-0">
                        <Avatar
                          src={m.user_avatar_url ?? undefined}
                          name={studentName}
                          size="sm"
                        />
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 ring-surface",
                            attendanceDotColor(m.attendance_status),
                          )}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">
                          {studentName}
                        </p>
                        <p className="text-xs tabular-nums text-ink-3">
                          Tham gia: {formatJoinedDate(m.joined_at)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({
                          isOpen: true,
                          userId: memberId,
                          name: studentName,
                        })
                      }
                      aria-label={`Xóa ${studentName} khỏi tổ`}
                      className="cm-hit grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-ink-3 hover:bg-danger/10 hover:text-danger-text"
                    >
                      <Icons.Trash size={15} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Modal>

      <ConfirmModal
        isOpen={confirmDelete.isOpen}
        onClose={() =>
          !isRemoving && setConfirmDelete({ isOpen: false, userId: null, name: "" })
        }
        onConfirm={executeRemoveMember}
        isLoading={isRemoving}
        variant="danger"
        title="Xóa thành viên khỏi tổ?"
        description={
          <>
            Bạn có chắc chắn muốn xóa{" "}
            <strong className="font-semibold text-ink">{confirmDelete.name}</strong>{" "}
            khỏi tổ không?
          </>
        }
        confirmText="Xóa khỏi tổ"
      />
    </Card>
  );
};
