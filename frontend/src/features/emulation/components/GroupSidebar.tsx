import { useState } from "react";
import { Icons } from "@/components/lg";
import { cn } from "@/lib/cn";
import {
  Avatar,
  Button,
  ConfirmModal,
  DropdownMenu,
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
    <div className="overflow-hidden rounded-ui-card border border-hairline bg-surface">
      <div className="flex items-center justify-between border-b border-hairline px-3.5 py-2.5">
        <span className="text-ui-subhead font-medium text-ink">Danh sách tổ</span>

        <div className="inline-flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            aria-label="Xóa tổ"
            title="Xóa tổ"
            className="ws-icon-btn lg-hit hover:text-danger-text"
          >
            <Icons.Minus size={14} />
          </button>
          <button
            type="button"
            onClick={addGroup}
            aria-label="Thêm tổ mới"
            title="Thêm tổ mới"
            className="ws-icon-btn lg-hit"
          >
            <Icons.Plus size={14} />
          </button>
        </div>
      </div>

      <nav
        aria-label="Danh sách tổ thi đua"
        className="no-scrollbar flex flex-row gap-1 overflow-x-auto p-2 lg:flex-col lg:overflow-x-visible"
      >
        {groups.map((group) => {
          const isSelected = selectedTeam === group.id;
          const isEditing = editingGroupId === group.id;

          return (
            <div
              key={group.id}
              className={cn(
                "flex shrink-0 items-center justify-between gap-1.5 rounded-ui-control px-2.5 py-1.5 transition-colors duration-fast lg:shrink",
                isSelected
                  ? "bg-accent/9 text-accent-strong"
                  : "text-ink-2 hover:bg-surface-2 hover:text-ink",
              )}
            >
              {isEditing ? (
                <div className="flex min-w-40 flex-1 items-center gap-1">
                  <input
                    autoFocus
                    aria-label="Tên tổ mới"
                    className="h-7 min-w-0 flex-1 rounded-ui-control border border-accent-strong bg-surface px-2 text-ui-callout text-ink outline-none"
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
                    className="ws-icon-btn text-success-text"
                  >
                    <Icons.Check size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingGroupId(null)}
                    aria-label="Hủy đổi tên"
                    className="ws-icon-btn text-danger-text"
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
                    className="flex min-w-0 flex-1 items-center gap-2 py-0.5 text-left"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 shrink-0 rounded-pill",
                        isSelected ? "bg-accent-strong" : "bg-ink-4",
                      )}
                    />
                    <span
                      className={cn(
                        "truncate text-ui-callout",
                        isSelected ? "font-semibold" : "font-medium",
                      )}
                    >
                      {group.name}
                    </span>
                  </button>

                  <DropdownMenu
                    align="right"
                    trigger={({ onClick: toggle, "aria-expanded": expanded, "aria-haspopup": haspopup }) => (
                      <button
                        type="button"
                        onClick={toggle}
                        aria-expanded={expanded}
                        aria-haspopup={haspopup}
                        aria-label={`Tùy chọn cho ${group.name}`}
                        className="ws-icon-btn size-7 shrink-0"
                      >
                        <Icons.MoreVertical size={14} />
                      </button>
                    )}
                    items={[
                      {
                        id: "members",
                        label: "Quản lý thành viên",
                        icon: <Icons.Users size={15} />,
                        onSelect: () => handleOpenMembers(group),
                      },
                      {
                        id: "rename",
                        label: "Đổi tên tổ",
                        icon: <Icons.Edit size={15} />,
                        onSelect: () => {
                          setEditingGroupId(group.id);
                          setEditGroupName(group.name);
                        },
                      },
                      {
                        id: "delete",
                        label: "Xóa tổ",
                        icon: <Icons.Trash size={15} />,
                        variant: "danger",
                        onSelect: () => setShowDeleteModal(true),
                      },
                    ]}
                  />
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
            <p className="py-8 text-center text-ui-callout text-ink-2">
              Chưa có thành viên nào trong tổ này.
            </p>
          ) : (
            <ul className="divide-y divide-hairline overflow-hidden rounded-ui-card border border-hairline">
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
                            "absolute -right-0.5 -bottom-0.5 size-2.5 rounded-pill ring-2 ring-surface",
                            attendanceDotColor(m.attendance_status),
                          )}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-ui-headline text-ink">
                          {studentName}
                        </p>
                        <p className="text-ui-caption tabular-nums text-ink-2">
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
                      className="ws-icon-btn lg-hit shrink-0 hover:text-danger-text"
                    >
                      <Icons.Trash size={16} />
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
            <strong className="font-medium text-ink">{confirmDelete.name}</strong> khỏi
            tổ không?
          </>
        }
        confirmText="Xóa khỏi tổ"
      />
    </div>
  );
};
