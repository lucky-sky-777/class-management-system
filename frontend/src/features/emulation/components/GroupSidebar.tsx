import { useState } from "react";
import { Plus, Minus, Pencil, Check, X, Users, Trash2 } from "lucide-react";
import {
  Avatar,
  Button,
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
    if (status === "PRESENT") return "bg-[var(--green)]";
    if (status === "ABSENT_EXCUSED") return "bg-[var(--amber)]";
    if (status === "LATE") return "bg-[var(--violet)]";
    return "bg-[var(--red)]";
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-3)]">
          Danh sách tổ
        </span>

        <div className="inline-flex items-center gap-0.5 bg-[var(--bg-surface)] p-0.5 rounded-[var(--r-md)] border border-[var(--rule)]">
          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            aria-label="Xóa tổ"
            title="Xóa tổ"
            className="h-7 w-7 inline-flex items-center justify-center rounded-[var(--r-sm)] text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-[background-color,color] duration-140"
          >
            <Minus size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={addGroup}
            aria-label="Thêm tổ mới"
            title="Thêm tổ mới"
            className="h-7 w-7 inline-flex items-center justify-center rounded-[var(--r-sm)] text-[var(--ink-3)] hover:text-[var(--green-text)] hover:bg-[var(--green-fill)] transition-[background-color,color] duration-140"
          >
            <Plus size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      <nav
        aria-label="Danh sách tổ thi đua"
        className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible no-scrollbar pb-1 lg:pb-0"
      >
        {groups.map((group) => {
          const isSelected = selectedTeam === group.id;
          const isEditing = editingGroupId === group.id;

          return (
            <div
              key={group.id}
              className={[
                "group shrink-0 lg:shrink flex items-center justify-between gap-2 px-3 py-2.5 rounded-[var(--r-lg)] border transition-[background-color,border-color,color] duration-140",
                isSelected
                  ? "bg-[var(--primary-fill)] text-[var(--primary-text)] border-[var(--primary-border)]"
                  : "bg-[var(--bg-surface)] text-[var(--ink-2)] border-[var(--rule)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]",
              ].join(" ")}
            >
              {isEditing ? (
                <div className="flex items-center gap-1 flex-1 min-w-[160px]">
                  <input
                    autoFocus
                    aria-label="Tên tổ mới"
                    className="w-full min-w-0 bg-[var(--bg-surface)] border border-[var(--primary)] rounded-[var(--r-sm)] text-xs px-2 py-1 outline-none focus:ring-2 focus:ring-[var(--primary-soft)] text-[var(--ink-1)] font-semibold"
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
                    className="p-1 rounded-[var(--r-sm)] text-[var(--green-text)] hover:bg-[var(--green-fill)] shrink-0"
                  >
                    <Check size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingGroupId(null)}
                    aria-label="Hủy đổi tên"
                    className="p-1 rounded-[var(--r-sm)] text-[var(--red-text)] hover:bg-[var(--red-fill)] shrink-0"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setSelectedTeam(group.id)}
                    aria-pressed={isSelected}
                    className="flex items-center gap-2.5 flex-1 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-[var(--r-xs)]"
                  >
                    <span
                      aria-hidden="true"
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        isSelected ? "bg-[var(--primary)]" : "bg-[var(--ink-4)]"
                      }`}
                    />
                    <span className="text-sm font-semibold truncate">
                      {group.name}
                    </span>
                  </button>

                  <div className="flex items-center gap-0.5 shrink-0 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 transition-opacity duration-140">
                    <button
                      type="button"
                      onClick={() => handleOpenMembers(group)}
                      aria-label={`Thành viên của ${group.name}`}
                      title="Thành viên tổ"
                      className="p-1.5 rounded-[var(--r-sm)] text-[var(--ink-3)] hover:text-[var(--primary)] hover:bg-[var(--bg-surface)] transition-[background-color,color] duration-140"
                    >
                      <Users size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGroupId(group.id);
                        setEditGroupName(group.name);
                      }}
                      aria-label={`Đổi tên ${group.name}`}
                      title="Đổi tên tổ"
                      className="p-1.5 rounded-[var(--r-sm)] text-[var(--ink-3)] hover:text-[var(--primary)] hover:bg-[var(--bg-surface)] transition-[background-color,color] duration-140"
                    >
                      <Pencil size={14} aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </nav>

      {/* Group Members Modal */}
      <Modal
        isOpen={showMemberModal}
        onClose={() => setShowMemberModal(false)}
        size="md"
        mobileSheet
        title={activeGroup?.name || "Thành viên tổ"}
      >
        <div className="space-y-4">
          <div className="flex flex-col xs:flex-row gap-2">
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
              leftIcon={<Plus size={15} aria-hidden="true" />}
            >
              Thêm
            </Button>
          </div>

          {isLoadingMembers ? (
            <LoadingState size="sm" label="Đang tải thành viên…" />
          ) : members.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--ink-3)]">
              Chưa có thành viên nào trong tổ này.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--rule)] border border-[var(--rule)] rounded-[var(--r-lg)] overflow-hidden">
              {members.map((m) => {
                const studentName =
                  m.user_display_name || m.display_name || m.full_name || "Học sinh";
                const memberId = String(m.user_id || m.id || "");
                return (
                  <li
                    key={memberId}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-[var(--bg-surface)]"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="relative shrink-0">
                        <Avatar
                          src={m.user_avatar_url ?? undefined}
                          name={studentName}
                          size="sm"
                        />
                        <span
                          aria-hidden="true"
                          className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[var(--bg-surface)] ${attendanceDotColor(
                            m.attendance_status,
                          )}`}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[var(--ink-1)] truncate">
                          {studentName}
                        </p>
                        <p className="text-xs text-[var(--ink-3)] tabular-nums">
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
                      className="p-2 text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] rounded-[var(--r-md)] transition-[background-color,color] duration-140 shrink-0"
                    >
                      <Trash2 size={15} aria-hidden="true" />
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
            <strong className="text-[var(--ink-1)]">{confirmDelete.name}</strong> khỏi
            tổ không?
          </>
        }
        confirmText="Xóa khỏi tổ"
      />
    </div>
  );
};
