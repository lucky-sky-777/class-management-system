import { useState } from "react";
import { Plus, Minus, Pencil, Check, X, Users, Trash2, Loader2 } from "lucide-react";
import { Modal } from "@shared/components/ui/Modal";
import { ConfirmModal } from "@shared/components/ui/ConfirmModal";
import type { GroupItem, GroupMember } from "@features/emulation/types";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { Avatar } from "@shared/components/ui/Avatar";
import { Button } from "@shared/components/Button";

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
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-wider">
          Lựa chọn tổ
        </span>

        <div className="flex gap-1 bg-[var(--bg-surface)] p-0.5 rounded-[var(--r-md)] border border-[var(--rule)]">
          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            aria-label="Xóa tổ"
            title="Xóa tổ"
            className="p-1.5 text-[var(--ink-3)] hover:text-[var(--red-text)] rounded transition-colors"
          >
            <Minus size={14} />
          </button>
          <div className="w-px bg-[var(--rule)] my-1" aria-hidden="true" />
          <button
            type="button"
            onClick={addGroup}
            aria-label="Thêm tổ mới"
            title="Thêm tổ mới"
            className="p-1.5 text-[var(--ink-3)] hover:text-[var(--green-text)] rounded transition-colors"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      <nav aria-label="Danh sách tổ" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
        {groups.map((group) => {
          const isActive = selectedTeam === group.id;
          return (
            <div
              key={group.id}
              onClick={() => setSelectedTeam(group.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedTeam(group.id);
                }
              }}
              role="button"
              tabIndex={0}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[var(--r-lg)] transition-colors group cursor-pointer border ${
                isActive
                  ? "bg-[var(--primary-fill)] text-[var(--primary-text)] border-[var(--primary-border)]"
                  : "bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-2)] text-[var(--ink-2)] border-[var(--rule)]"
              }`}
            >
              <div className="flex items-center gap-2.5 flex-1 min-w-0">
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    isActive ? "bg-[var(--primary)]" : "bg-[var(--ink-4)]"
                  }`}
                  aria-hidden="true"
                />

                {editingGroupId === group.id ? (
                  <div
                    className="flex items-center gap-1.5 w-full mr-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      value={editGroupName}
                      onChange={(e) => setEditGroupName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveGroupName(group.id);
                        if (e.key === "Escape") setEditingGroupId(null);
                      }}
                      className="w-full bg-[var(--bg-surface)] border border-[var(--primary)] rounded-[var(--r-sm)] text-xs px-2 py-1 outline-none text-[var(--ink-1)] font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveGroupName(group.id)}
                      aria-label="Lưu tên tổ"
                      className="text-[var(--green-text)] hover:bg-[var(--green-fill)] p-1 rounded shrink-0"
                    >
                      <Check size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingGroupId(null)}
                      aria-label="Hủy đổi tên tổ"
                      className="text-[var(--red-text)] hover:bg-[var(--red-fill)] p-1 rounded shrink-0"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <span className="text-sm font-semibold truncate">
                    {group.name}
                  </span>
                )}
              </div>

              {editingGroupId !== group.id && (
                <div className="flex items-center gap-1 ml-2 shrink-0 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenMembers(group);
                    }}
                    aria-label={`Thành viên ${group.name}`}
                    className="p-1.5 text-[var(--ink-3)] hover:text-[var(--primary-text)] hover:bg-[var(--bg-surface)] rounded-[var(--r-sm)] transition-colors"
                    title="Thành viên tổ"
                  >
                    <Users size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingGroupId(group.id);
                      setEditGroupName(group.name);
                    }}
                    aria-label={`Đổi tên ${group.name}`}
                    className="p-1.5 text-[var(--ink-3)] hover:text-[var(--primary-text)] hover:bg-[var(--bg-surface)] rounded-[var(--r-sm)] transition-colors"
                    title="Đổi tên tổ"
                  >
                    <Pencil size={14} />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Member Management Modal */}
      <Modal
        isOpen={showMemberModal}
        onClose={() => setShowMemberModal(false)}
        title={`Thành viên ${activeGroup?.name || ""}`}
        size="md"
      >
        <div className="space-y-4">
          <div className="flex flex-col xs:flex-row gap-2 bg-[var(--bg-surface-2)] p-2.5 rounded-[var(--r-lg)] border border-[var(--rule)]">
            <select
              aria-label="Chọn học sinh để thêm vào tổ"
              value={newUserId}
              onChange={(e) => setNewUserId(e.target.value)}
              className="w-full xs:flex-1 bg-[var(--bg-surface)] border border-[var(--rule-md)] rounded-[var(--r-md)] h-9 px-3 text-sm text-[var(--ink-1)] outline-none"
            >
              <option value="" disabled>
                Chọn học sinh…
              </option>
              {availableMembers.map((m) => (
                <option key={m.user_id || m.id} value={m.user_id || m.id}>
                  {m.user_display_name || m.display_name || "Học sinh"}
                </option>
              ))}
            </select>
            <Button
              variant="primary"
              size="sm"
              disabled={!newUserId}
              onClick={handleAddMember}
              leftIcon={<Plus size={15} />}
              className="w-full xs:w-auto shrink-0"
            >
              Thêm
            </Button>
          </div>

          <div className="space-y-2 max-h-[50dvh] overflow-y-auto overscroll-contain pr-1">
            {isLoadingMembers ? (
              <div className="py-10 flex justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-[var(--primary)]" />
              </div>
            ) : members.length === 0 ? (
              <div className="py-10 text-center text-[var(--ink-3)] text-sm">
                Chưa có thành viên nào trong tổ này.
              </div>
            ) : (
              members.map((m) => {
                const studentName =
                  m.user_display_name ||
                  m.display_name ||
                  m.full_name ||
                  "Học sinh";

                return (
                  <div
                    key={m.id || m.user_id}
                    className="flex items-center justify-between gap-3 bg-[var(--bg-surface)] p-3 rounded-[var(--r-lg)] border border-[var(--rule)]"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <Avatar
                        src={m.user_avatar_url}
                        name={studentName}
                        size="sm"
                        status={
                          m.attendance_status === "PRESENT"
                            ? "online"
                            : "busy"
                        }
                      />

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[var(--ink-1)] truncate">
                          {studentName}
                        </p>
                        <p className="text-xs text-[var(--ink-3)] tabular-nums">
                          Tham gia: {m.joined_at?.split(",")[1] || "—"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({
                          isOpen: true,
                          userId: String(m.user_id || m.id || ""),
                        })
                      }
                      aria-label={`Xóa ${studentName} khỏi tổ`}
                      className="p-2 text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] rounded-[var(--r-md)] transition-colors shrink-0"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </Modal>

      <ConfirmModal
        isOpen={confirmDelete.isOpen}
        onClose={() => setConfirmDelete({ isOpen: false, userId: null })}
        onConfirm={executeRemoveMember}
        title="Xác nhận xóa"
        description="Bạn có chắc chắn muốn xóa học sinh này khỏi tổ không? Hành động này không thể hoàn tác."
        confirmText="Xóa khỏi tổ"
        variant="danger"
      />
    </div>
  );
};
