import { useState } from "react";
import { Button, EmptyState, Icons, Select, UICard, UICardHeader } from "@/components/lg";
import { Modal } from "@shared/components/ui/Modal";
import { Avatar } from "@shared/components/ui/Avatar";
import type { GroupItem, GroupMember } from "@features/emulation/types";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { cn } from "@/lib/cn";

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
  }>({
    isOpen: false,
    userId: null,
  });

  const showToast = useToastStore((state) => state.showToast);

  const handleSaveGroupName = async (id: number) => {
    if (!editGroupName.trim()) {
      showToast("Tên tổ không được để trống!", ToastType.WARNING);
      return;
    }

    try {
      const isSuccess = await editGroup(id, editGroupName.trim());
      if (isSuccess) {
        showToast("Đã đổi tên tổ thành công!", ToastType.SUCCESS);
        setEditingGroupId(null);
      } else {
        showToast("Không thể cập nhật tên tổ!", ToastType.ERROR);
      }
    } catch {
      showToast("Đã có lỗi xảy ra!", ToastType.ERROR);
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
    if (!activeGroup?.id) {
      showToast("Không tìm thấy thông tin tổ hiện tại!", ToastType.ERROR);
      return;
    }

    if (!newUserId) {
      showToast("Vui lòng chọn học sinh!", ToastType.WARNING);
      return;
    }
    try {
      const isSuccess = await addMemberToGroup(activeGroup.id, newUserId);
      if (isSuccess) {
        setNewUserId("");
        showToast("Đã thêm thành viên vào tổ!", ToastType.SUCCESS);
        const [groupMembers, ungrouped] = await Promise.all([
          fetchGroupMembers(activeGroup.id),
          fetchUngroupedMembers(),
        ]);
        setMembers(groupMembers);
        setAvailableMembers(ungrouped);
      } else {
        showToast("Lỗi thêm thành viên!", ToastType.ERROR);
      }
    } catch {
      showToast("Có lỗi xảy ra khi thêm!", ToastType.ERROR);
    }
  };

  const executeRemoveMember = async () => {
    if (!confirmDelete.userId || !activeGroup?.id) return;

    try {
      const isSuccess = await removeMemberFromGroup(
        activeGroup.id,
        confirmDelete.userId,
      );
      if (isSuccess) {
        showToast("Đã xóa thành viên thành công!", ToastType.SUCCESS);
        setMembers(
          members.filter(
            (m) => String(m.user_id || m.id) !== String(confirmDelete.userId),
          ),
        );
        const ungrouped = await fetchUngroupedMembers();
        setAvailableMembers(ungrouped);
      } else {
        showToast("Lỗi khi xóa thành viên!", ToastType.ERROR);
      }
    } catch {
      showToast("Có lỗi xảy ra!", ToastType.ERROR);
    } finally {
      setConfirmDelete({ isOpen: false, userId: null });
    }
  };

  return (
    <UICard padded={false} className="overflow-hidden">
      <div className="border-b border-hairline px-card-ui py-3">
        <UICardHeader
          title="Lựa chọn tổ"
          action={
            <div className="flex items-center gap-0.5">
              <Button
                type="button"
                variant="ghost"
                size="icon-ui"
                onClick={() => setShowDeleteModal(true)}
                aria-label="Xóa tổ"
              >
                <Icons.Minus size={16} />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-ui"
                onClick={addGroup}
                aria-label="Thêm tổ"
              >
                <Icons.Plus size={16} />
              </Button>
            </div>
          }
          className="mb-0"
        />
      </div>

      <nav className="flex flex-col gap-0.5 p-2">
        {groups.map((group) => {
          const selected = selectedTeam === group.id;
          return (
            <div
              key={group.id}
              onClick={() => setSelectedTeam(group.id)}
              className={cn(
                "group flex cursor-pointer items-center justify-between gap-2 rounded-ui-control px-3 py-2 transition-colors",
                selected
                  ? "bg-ink/[0.08] text-ink"
                  : "text-ink-2 hover:bg-ink/[0.04] hover:text-ink",
              )}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <span
                  className={cn(
                    "size-1.5 shrink-0 rounded-pill",
                    selected ? "bg-accent-strong" : "bg-ink-4",
                  )}
                />

                {editingGroupId === group.id ? (
                  <div
                    className="flex flex-1 items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="lg-ui-input h-7">
                      <input
                        autoFocus
                        value={editGroupName}
                        onChange={(e) => setEditGroupName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSaveGroupName(group.id);
                          if (e.key === "Escape") setEditingGroupId(null);
                        }}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-ui"
                      onClick={() => handleSaveGroupName(group.id)}
                      aria-label="Lưu thay đổi"
                      className="text-success-text"
                    >
                      <Icons.Check size={14} />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-ui"
                      onClick={() => setEditingGroupId(null)}
                      aria-label="Hủy bỏ"
                    >
                      <Icons.X size={14} />
                    </Button>
                  </div>
                ) : (
                  <span className="truncate text-ui-body font-medium">{group.name}</span>
                )}
              </div>

              {editingGroupId !== group.id && (
                <div className="flex shrink-0 items-center gap-0.5 sm:opacity-0 sm:group-hover:opacity-100">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-ui"
                    aria-label="Thành viên tổ"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenMembers(group);
                    }}
                  >
                    <Icons.Users size={14} />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-ui"
                    aria-label="Đổi tên tổ"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingGroupId(group.id);
                      setEditGroupName(group.name);
                    }}
                  >
                    <Icons.Edit size={14} />
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <Modal
        isOpen={showMemberModal}
        onClose={() => setShowMemberModal(false)}
        title={`Tổ ${activeGroup?.name || ""}`}
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="min-w-0 flex-1">
              <Select
                aria-label="Chọn học sinh"
                value={newUserId}
                onChange={(e) => setNewUserId(e.target.value)}
              >
                <option value="" disabled>
                  Chọn học sinh...
                </option>
                {availableMembers.map((m) => (
                  <option key={m.user_id || m.id} value={m.user_id || m.id}>
                    {m.user_display_name || m.display_name || "Học sinh"}
                  </option>
                ))}
              </Select>
            </div>
            <Button
              type="button"
              variant="accent"
              size="ui"
              disabled={!newUserId}
              onClick={handleAddMember}
            >
              <Icons.Plus size={16} />
              Thêm
            </Button>
          </div>

          <div className="max-h-[50dvh] divide-y divide-hairline overflow-y-auto">
            {isLoadingMembers ? (
              <div className="flex justify-center py-8">
                <div className="size-5 animate-spin rounded-pill border-2 border-hairline-strong border-t-accent-strong" />
              </div>
            ) : members.length === 0 ? (
              <EmptyState
                icon={<Icons.Users size={20} />}
                title="Chưa có thành viên"
                body="Thêm học sinh từ danh sách phía trên vào tổ này."
              />
            ) : (
              members.map((m) => {
                const studentName =
                  m.user_display_name || m.display_name || m.full_name || "Học sinh";

                return (
                  <div
                    key={m.id || m.user_id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar
                        src={m.user_avatar_url ?? undefined}
                        name={studentName}
                        size="sm"
                        status={m.attendance_status === "PRESENT" ? "online" : "busy"}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-ui-headline text-ink">{studentName}</p>
                        <p className="text-ui-caption text-ink-2">
                          Tham gia: {m.joined_at?.split(",")[1] || "..."}
                        </p>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-ui"
                      aria-label="Xóa khỏi tổ"
                      className="text-ink-2 hover:text-danger-text"
                      onClick={() =>
                        setConfirmDelete({
                          isOpen: true,
                          userId: String(m.user_id || m.id || ""),
                        })
                      }
                    >
                      <Icons.Trash size={16} />
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={confirmDelete.isOpen}
        onClose={() => setConfirmDelete({ isOpen: false, userId: null })}
        title="Xác nhận xóa"
        footer={
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="ui"
              onClick={() => setConfirmDelete({ isOpen: false, userId: null })}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="ui"
              onClick={executeRemoveMember}
            >
              Xác nhận xóa
            </Button>
          </div>
        }
      >
        <p className="text-ui-body text-ink-2">
          Bạn có chắc chắn muốn xóa học sinh này khỏi tổ không? Hành động này không thể
          hoàn tác.
        </p>
      </Modal>
    </UICard>
  );
};
