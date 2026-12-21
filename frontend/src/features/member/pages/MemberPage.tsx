import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { UserCheck, Copy, Check } from "lucide-react";
import { useMembers } from "@features/member/hooks/useMembers";
import { useAuth } from "@features/auth";
import { memberAPI } from "@features/member/api";
import { GroupSection } from "@features/member/components/GroupSection";
import type { Member, MemberRole } from "@features/member/types";
import { useToastStore } from "@app/store";
import { ToastType, PermissionCode } from "@shared/domain/enums";
import { MemberPermissionsModal } from "@features/member/components/MemberPermissionsModal";
import { useFriendBatchStatus } from "@features/friend";
import { LoadingView } from "@shared/components/ui/Skeleton";
import { ConfirmDialog } from "@shared/components/ui/ConfirmDialog";

export const MemberPage = () => {
  const { classId } = useParams<{ classId: string }>();
  const { user } = useAuth();
  const [showPending, setShowPending] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const { classInfo, members, isLoading, myRole, refresh } = useMembers(
    classId!,
    user?.id,
  );

  const showToast = useToastStore((state) => state.showToast);

  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [isSubmittingPermissions, setIsSubmittingPermissions] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState<{
    isOpen: boolean;
    userId: number | null;
  }>({ isOpen: false, userId: null });

  const handleKick = (userId: number) => {
    setConfirmDelete({ isOpen: true, userId });
  };

  const executeKick = async () => {
    if (!confirmDelete.userId) return;
    try {
      await memberAPI.kickMember(classId!, confirmDelete.userId);
      showToast("Đã xóa thành viên khỏi nhóm.", ToastType.SUCCESS);
      refresh(true);
    } catch {
      showToast("Không thể xóa thành viên.", ToastType.ERROR);
    } finally {
      setConfirmDelete({ isOpen: false, userId: null });
    }
  };

  const handleManagePermissionsClick = (member: Member) => {
    setSelectedMember(member);
    setIsPermissionsModalOpen(true);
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
      refresh(true);
    } catch {
      showToast("Không thể lưu phân quyền.", ToastType.ERROR);
    } finally {
      setIsSubmittingPermissions(false);
    }
  };

  const isAdminOrHasPermissions = (m: Member) =>
    m.role === "CLASS_ADMIN" ||
    m.role === "OWNER" ||
    (m.permissions?.length ?? 0) > 0;

  const activeMembers = useMemo(
    () => members.filter((m) => m.role !== "PENDING"),
    [members],
  );

  const activeMemberIds = useMemo(
    () =>
      activeMembers
        .map((m) => Number(m.userId))
        .filter((id) => !Number.isNaN(id) && id > 0),
    [activeMembers],
  );
  const {
    statusMap: friendStatusMap,
    updateStatusLocal: updateFriendStatusLocal,
  } = useFriendBatchStatus(activeMemberIds);

  const ownerMembers = activeMembers.filter((m) => m.role === "OWNER");
  const adminMembers = activeMembers.filter(
    (m) => m.role !== "OWNER" && isAdminOrHasPermissions(m),
  );
  const regularMembers = activeMembers.filter(
    (m) => m.role !== "OWNER" && !isAdminOrHasPermissions(m),
  );

  if (!classInfo || isLoading) {
    return <LoadingView label="Đang tải danh sách thành viên…" />;
  }

  const pendingMembers = members.filter((m) => m.role === "PENDING");
  const isPrivateClass =
    classInfo.type === "PRIVATE" || classInfo.privacy === "PRIVATE";

  const handleCopyCode = () => {
    if (!classInfo.code) return;
    navigator.clipboard.writeText(classInfo.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1600);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold text-[var(--ink-1)] tracking-[-0.02em]">
            Thành viên nhóm
          </h1>
          <p className="text-[13.5px] text-[var(--ink-2)] mt-1">
            {classInfo.name} ·{" "}
            <span className="tabular-nums">{activeMembers.length}</span> thành viên
          </p>
        </div>

        {classInfo.code ? (
          <button
            type="button"
            onClick={handleCopyCode}
            className="btn-ui btn-ui-secondary btn-ui-sm self-start sm:self-auto font-mono"
          >
            {copiedCode ? (
              <Check size={14} className="text-[var(--green-text)]" aria-hidden="true" />
            ) : (
              <Copy size={14} className="text-[var(--ink-3)]" aria-hidden="true" />
            )}
            <span>Mã: {classInfo.code}</span>
          </button>
        ) : null}
      </header>

      {(myRole === "OWNER" || myRole === "CLASS_ADMIN") &&
      isPrivateClass &&
      pendingMembers.length > 0 ? (
        <div className="surface-card p-4 bg-[var(--amber-fill)] border-[var(--amber-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <UserCheck size={18} className="text-[var(--amber-text)] shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-[13.5px] font-semibold text-[var(--ink-1)]">
                Yêu cầu tham gia chờ duyệt
              </h2>
              <p className="text-[12.5px] text-[var(--ink-2)] tabular-nums">
                {pendingMembers.length} yêu cầu đang chờ phản hồi.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowPending((prev) => !prev)}
            className="btn-ui btn-ui-secondary btn-ui-sm self-start sm:self-auto"
          >
            {showPending ? "Ẩn danh sách" : "Xem yêu cầu"}
          </button>
        </div>
      ) : null}

      {showPending && pendingMembers.length > 0 ? (
        <GroupSection
          title="Đang chờ duyệt"
          data={pendingMembers}
          myRole={myRole}
          isPendingSection={true}
          onRefresh={refresh}
        />
      ) : null}

      <GroupSection
        title="Chủ nhóm"
        data={ownerMembers}
        myRole={myRole}
        onKick={handleKick}
        onManagePermissions={handleManagePermissionsClick}
        onRefresh={refresh}
        friendStatusMap={friendStatusMap}
        onFriendStatusChange={updateFriendStatusLocal}
      />

      {adminMembers.length > 0 ? (
        <GroupSection
          title="Quản trị viên & hỗ trợ"
          data={adminMembers}
          myRole={myRole}
          onKick={handleKick}
          onManagePermissions={handleManagePermissionsClick}
          onRefresh={refresh}
          friendStatusMap={friendStatusMap}
          onFriendStatusChange={updateFriendStatusLocal}
        />
      ) : null}

      <GroupSection
        title="Thành viên"
        data={regularMembers}
        myRole={myRole}
        onKick={handleKick}
        onManagePermissions={handleManagePermissionsClick}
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
        title="Xóa thành viên khỏi nhóm?"
        description="Thành viên này sẽ mất quyền truy cập vào tài liệu riêng tư của nhóm."
        confirmLabel="Xóa thành viên"
        tone="danger"
        onConfirm={executeKick}
        onClose={() => setConfirmDelete({ isOpen: false, userId: null })}
      />
    </div>
  );
};
