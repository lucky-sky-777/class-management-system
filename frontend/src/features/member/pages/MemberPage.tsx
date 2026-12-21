import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { UserCheck } from "lucide-react";
import { useMembers } from "@features/member/hooks/useMembers";
import { useAuth } from "@features/auth";
import { memberAPI } from "@features/member/api";
import { GroupSection } from "@features/member/components/GroupSection";
import type { Member, MemberRole } from "@features/member/types";
import { useToastStore } from "@app/store";
import { ToastType, PermissionCode } from "@shared/domain/enums";
import { MemberPermissionsModal } from "@features/member/components/MemberPermissionsModal";
import { useFriendBatchStatus } from "@features/friend";
import { ConfirmDialog } from "@shared/components/ui/ConfirmDialog";
import { Button } from "@shared/components/ui/Button";
import { LoadingPanel } from "@shared/components/ui/States";

export const MemberPage = () => {
  const { classId } = useParams<{ classId: string }>();
  const { user } = useAuth();
  const [showPending, setShowPending] = useState(false);
  const { classInfo, members, isLoading, myRole, refresh } = useMembers(
    classId!,
    user?.id,
  );
  const showToast = useToastStore((s) => s.showToast);

  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [isSubmittingPermissions, setIsSubmittingPermissions] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{
    isOpen: boolean;
    userId: number | null;
  }>({ isOpen: false, userId: null });

  const executeKick = async () => {
    if (!confirmDelete.userId) return;
    try {
      await memberAPI.kickMember(classId!, confirmDelete.userId);
      showToast("Đã xóa thành viên khỏi lớp.", ToastType.SUCCESS);
      void refresh();
    } catch {
      showToast("Không thể xóa thành viên.", ToastType.ERROR);
    } finally {
      setConfirmDelete({ isOpen: false, userId: null });
    }
  };

  const handleSavePermissions = async (
    role: MemberRole,
    permissions: PermissionCode[],
  ) => {
    if (!selectedMember) return;
    setIsSubmittingPermissions(true);
    try {
      await memberAPI.updateMemberAuthorities(
        classId!,
        selectedMember.userId,
        role,
        permissions,
      );
      showToast(
        `Đã cập nhật quyền cho ${selectedMember.displayName}.`,
        ToastType.SUCCESS,
      );
      setIsPermissionsModalOpen(false);
      void refresh();
    } catch {
      showToast("Có lỗi xảy ra khi lưu phân quyền.", ToastType.ERROR);
    } finally {
      setIsSubmittingPermissions(false);
    }
  };

  const isAdminOrHasPermissions = (m: Member) =>
    m.role === "CLASS_ADMIN" ||
    m.role === "OWNER" ||
    (m.permissions?.length ?? 0) > 0;

  const activeMembers = members.filter((m) => m.role !== "PENDING");
  const activeMemberIds = useMemo(
    () =>
      activeMembers
        .map((m) => Number(m.userId))
        .filter((id) => !Number.isNaN(id) && id > 0),
    [activeMembers],
  );
  const { statusMap: friendStatusMap, updateStatusLocal: updateFriendStatusLocal } =
    useFriendBatchStatus(activeMemberIds);

  const ownerMembers = activeMembers.filter((m) => m.role === "OWNER");
  const adminMembers = activeMembers.filter(
    (m) => m.role !== "OWNER" && isAdminOrHasPermissions(m),
  );
  const regularMembers = activeMembers.filter(
    (m) => m.role !== "OWNER" && !isAdminOrHasPermissions(m),
  );
  const pendingMembers = members.filter((m) => m.role === "PENDING");

  if (!classInfo || isLoading) {
    return <LoadingPanel label="Đang tải danh sách thành viên…" />;
  }

  const isPrivateClass =
    classInfo.type === "PRIVATE" || classInfo.privacy === "PRIVATE";
  const canManagePending =
    (myRole === "OWNER" || myRole === "CLASS_ADMIN") && isPrivateClass;

  return (
    <div className="max-w-3xl mx-auto py-2 space-y-8">
      <header className="space-y-1">
        <h1 className="text-[22px] font-semibold text-[var(--ink-1)] tracking-[-0.02em]">
          Thành viên
        </h1>
        <p className="text-[13px] text-[var(--ink-3)]">
          {classInfo.name} · Mã lớp{" "}
          <span className="font-mono text-[var(--ink-2)]">{classInfo.code}</span>
          {" · "}
          <span className="tabular-nums">{activeMembers.length} thành viên</span>
        </p>
      </header>

      {canManagePending ? (
        <div className="p-4 bg-[var(--bg-surface)] border border-[var(--amber-border)] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-9 h-9 rounded-[10px] bg-[var(--amber-fill)] text-[var(--amber-text)] flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <UserCheck size={18} />
            </span>
            <div className="min-w-0">
              <h2 className="text-[14px] font-semibold text-[var(--ink-1)]">
                Yêu cầu tham gia
              </h2>
              <p className="text-[13px] text-[var(--ink-2)] tabular-nums">
                {pendingMembers.length} yêu cầu đang chờ phê duyệt.
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowPending((v) => !v)}
          >
            {showPending ? "Ẩn danh sách" : "Xem danh sách"}
          </Button>
        </div>
      ) : null}

      {showPending ? (
        <GroupSection
          title="Đang chờ duyệt"
          data={pendingMembers}
          borderColor="var(--amber-border)"
          textColor="var(--amber-text)"
          myRole={myRole}
          isPendingSection={true}
          onRefresh={refresh}
        />
      ) : null}

      <GroupSection
        title="Chủ sở hữu"
        data={ownerMembers}
        borderColor="var(--rule-md)"
        textColor="var(--ink-1)"
        myRole={myRole}
        onKick={(userId) => setConfirmDelete({ isOpen: true, userId })}
        onManagePermissions={(member) => {
          setSelectedMember(member);
          setIsPermissionsModalOpen(true);
        }}
        onRefresh={refresh}
        friendStatusMap={friendStatusMap}
        onFriendStatusChange={updateFriendStatusLocal}
      />

      <GroupSection
        title="Quản trị viên"
        data={adminMembers}
        borderColor="var(--rule-md)"
        textColor="var(--ink-1)"
        myRole={myRole}
        onKick={(userId) => setConfirmDelete({ isOpen: true, userId })}
        onManagePermissions={(member) => {
          setSelectedMember(member);
          setIsPermissionsModalOpen(true);
        }}
        onRefresh={refresh}
        friendStatusMap={friendStatusMap}
        onFriendStatusChange={updateFriendStatusLocal}
      />

      <GroupSection
        title="Thành viên"
        data={regularMembers}
        borderColor="var(--rule-md)"
        textColor="var(--ink-1)"
        myRole={myRole}
        onKick={(userId) => setConfirmDelete({ isOpen: true, userId })}
        onManagePermissions={(member) => {
          setSelectedMember(member);
          setIsPermissionsModalOpen(true);
        }}
        onRefresh={refresh}
        friendStatusMap={friendStatusMap}
        onFriendStatusChange={updateFriendStatusLocal}
      />

      <MemberPermissionsModal
        isOpen={isPermissionsModalOpen}
        onClose={() => setIsPermissionsModalOpen(false)}
        member={selectedMember}
        onSave={handleSavePermissions}
        isSubmitting={isSubmittingPermissions}
      />

      <ConfirmDialog
        isOpen={confirmDelete.isOpen}
        onClose={() => setConfirmDelete({ isOpen: false, userId: null })}
        onConfirm={executeKick}
        tone="danger"
        title="Xóa thành viên?"
        description="Bạn có chắc chắn muốn xóa thành viên này khỏi lớp học? Hành động này không thể hoàn tác."
        confirmLabel="Xóa thành viên"
      />
    </div>
  );
};
