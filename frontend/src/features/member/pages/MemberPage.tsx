import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useMembers } from "@features/member/hooks/useMembers";
import { useAuth } from "@features/auth";
import { memberAPI } from "@features/member/api";
import { UserCheck } from "lucide-react";
import { GroupSection } from "@features/member/components/GroupSection";
import type { Member, MemberRole } from "@features/member/types";
import { useToastStore } from "@app/store";
import { ToastType, PermissionCode } from "@shared/domain/enums";
import { MemberPermissionsModal } from "@features/member/components/MemberPermissionsModal";
import { useFriendBatchStatus } from "@features/friend";
import {
  Button,
  ConfirmModal,
  ErrorState,
  LoadingState,
} from "@shared/components/ui";

const isAdminOrHasPermissions = (m: Member) => {
  if (m.role === "CLASS_ADMIN" || m.role === "OWNER") return true;
  return (m.permissions?.length ?? 0) > 0;
};

export const MemberPage = () => {
  const { classId } = useParams<{ classId: string }>();
  const { user } = useAuth();
  const [showPending, setShowPending] = useState(false);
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
    name: string;
  }>({ isOpen: false, userId: null, name: "" });
  const [isKicking, setIsKicking] = useState(false);

  const handleKick = (userId: number) => {
    const target = members.find((m) => Number(m.userId) === Number(userId));
    setConfirmDelete({
      isOpen: true,
      userId,
      name: target?.displayName || "thành viên này",
    });
  };

  const executeKick = async () => {
    if (!confirmDelete.userId) return;
    setIsKicking(true);
    try {
      await memberAPI.kickMember(classId!, confirmDelete.userId);
      showToast("Đã xóa thành viên khỏi lớp.", ToastType.SUCCESS);
      refresh(true);
      setConfirmDelete({ isOpen: false, userId: null, name: "" });
    } catch {
      showToast("Lỗi khi xóa thành viên.", ToastType.ERROR);
    } finally {
      setIsKicking(false);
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
        `Đã cập nhật phân quyền cho ${selectedMember.displayName}.`,
        ToastType.SUCCESS,
      );
      setIsPermissionsModalOpen(false);
      refresh(true);
    } catch (error) {
      console.error("Lỗi khi lưu phân quyền:", error);
      showToast("Có lỗi xảy ra khi lưu phân quyền.", ToastType.ERROR);
    } finally {
      setIsSubmittingPermissions(false);
    }
  };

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

  const { statusMap: friendStatusMap, updateStatusLocal: updateFriendStatusLocal } =
    useFriendBatchStatus(activeMemberIds);

  const ownerMembers = useMemo(
    () => activeMembers.filter((m) => m.role === "OWNER"),
    [activeMembers],
  );
  const adminMembers = useMemo(
    () =>
      activeMembers.filter(
        (m) => m.role !== "OWNER" && isAdminOrHasPermissions(m),
      ),
    [activeMembers],
  );
  const regularMembers = useMemo(
    () =>
      activeMembers.filter(
        (m) => m.role !== "OWNER" && !isAdminOrHasPermissions(m),
      ),
    [activeMembers],
  );
  const pendingMembers = useMemo(
    () => members.filter((m) => m.role === "PENDING"),
    [members],
  );

  if (isLoading) {
    return <LoadingState size="lg" label="Đang tải danh sách thành viên…" />;
  }

  if (!classInfo) {
    return (
      <div className="max-w-md mx-auto py-16 px-4">
        <ErrorState
          title="Không tìm thấy thông tin lớp học"
          message="Vui lòng thử tải lại trang hoặc kiểm tra quyền truy cập của bạn."
          onRetry={() => refresh(false)}
        />
      </div>
    );
  }

  const isPrivateClass =
    classInfo.type === "PRIVATE" || classInfo.privacy === "PRIVATE";
  const canApproveRequests = myRole === "OWNER" || myRole === "CLASS_ADMIN";

  return (
    <div className="max-w-4xl mx-auto py-2 pb-16 space-y-8">
      <header className="pb-4 border-b border-[var(--rule)] flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink-1)] tracking-tight">
            Thành viên lớp học
          </h1>
          <p className="text-sm text-[var(--ink-3)] mt-1">
            Lớp <strong className="text-[var(--ink-2)]">{classInfo.name}</strong> · Mã lớp{" "}
            <span className="font-mono font-semibold text-[var(--ink-2)] tabular-nums">
              {classInfo.code}
            </span>
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--bg-surface-2)] text-[var(--ink-2)] border border-[var(--rule)] tabular-nums self-start sm:self-auto">
          {activeMembers.length} thành viên
        </span>
      </header>

      {canApproveRequests && isPrivateClass && (
        <div className="p-4 sm:p-5 bg-[var(--amber-fill)] border border-[var(--amber-border)] rounded-[var(--r-xl)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className="w-10 h-10 rounded-[var(--r-md)] bg-[var(--bg-surface)] border border-[var(--amber-border)] text-[var(--amber-text)] flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <UserCheck size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-[var(--amber-text)] text-sm">
                Yêu cầu tham gia chờ duyệt
              </h2>
              <p className="text-xs text-[var(--ink-2)] mt-0.5 tabular-nums">
                Có {pendingMembers.length} thành viên đang chờ bạn phê duyệt.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPending((prev) => !prev)}
            className="w-full sm:w-auto border-[var(--amber-border)] bg-[var(--bg-surface)] text-[var(--amber-text)] hover:bg-[var(--bg-surface-2)]"
          >
            {showPending ? "Ẩn danh sách" : "Xem yêu cầu"}
          </Button>
        </div>
      )}

      {showPending && (
        <div className="animate-fade-up">
          <GroupSection
            title="Đang chờ duyệt"
            data={pendingMembers}
            accentClass="text-[var(--amber-text)] border-[var(--amber-border)]"
            myRole={myRole}
            isPendingSection={true}
            onRefresh={refresh}
          />
        </div>
      )}

      <GroupSection
        title="Chủ sở hữu"
        data={ownerMembers}
        accentClass="text-[var(--red-text)] border-[var(--red-border)]"
        myRole={myRole}
        onKick={handleKick}
        onManagePermissions={handleManagePermissionsClick}
        onRefresh={refresh}
        friendStatusMap={friendStatusMap}
        onFriendStatusChange={updateFriendStatusLocal}
      />

      <GroupSection
        title="Quản trị viên"
        data={adminMembers}
        accentClass="text-[var(--primary-text)] border-[var(--primary-border)]"
        myRole={myRole}
        onKick={handleKick}
        onManagePermissions={handleManagePermissionsClick}
        onRefresh={refresh}
        friendStatusMap={friendStatusMap}
        onFriendStatusChange={updateFriendStatusLocal}
      />

      <GroupSection
        title="Thành viên"
        data={regularMembers}
        accentClass="text-[var(--green-text)] border-[var(--green-border)]"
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

      <ConfirmModal
        isOpen={confirmDelete.isOpen}
        onClose={() =>
          !isKicking && setConfirmDelete({ isOpen: false, userId: null, name: "" })
        }
        onConfirm={executeKick}
        isLoading={isKicking}
        variant="danger"
        title="Xóa thành viên khỏi lớp?"
        description={
          <>
            Bạn có chắc chắn muốn mời{" "}
            <strong className="text-[var(--ink-1)]">{confirmDelete.name}</strong> ra
            khỏi lớp học không? Hành động này không thể hoàn tác.
          </>
        }
        confirmText="Xác nhận xóa"
      />
    </div>
  );
};
