import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { UICard, UISectionHeader } from "@/components/lg";
import { useMembers } from "@features/member/hooks/useMembers";
import { useAuth } from "@features/auth";
import { memberAPI } from "@features/member/api";
import { GroupSection } from "@features/member/components/GroupSection";
import type { Member, MemberRole } from "@features/member/types";
import { useToastStore } from "@app/store";
import { ToastType, PermissionCode } from "@shared/domain/enums";
import { MemberPermissionsModal } from "@features/member/components/MemberPermissionsModal";
import { useFriendBatchStatus } from "@features/friend";
import {
  Badge,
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
      <div className="mx-auto max-w-md py-16">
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
    <div className="space-y-6">
      <UISectionHeader
        title="Thành viên lớp học"
        description={
          <>
            Lớp <strong className="font-medium text-ink">{classInfo.name}</strong> · Mã lớp{" "}
            <span className="font-mono tabular-nums text-ink">{classInfo.code}</span>
          </>
        }
        action={
          <span className="shrink-0 text-ui-subhead tabular-nums text-ink-2">
            {activeMembers.length} thành viên
          </span>
        }
      />

      {canApproveRequests && isPrivateClass && (
        <UICard className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-ui-headline text-ink">
                Yêu cầu tham gia chờ duyệt
              </h2>
              <Badge variant="warning" dot>
                {pendingMembers.length} chờ duyệt
              </Badge>
            </div>
            <p className="text-ui-callout text-ink-2">
              Có {pendingMembers.length} thành viên đang chờ bạn phê duyệt.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPending((prev) => !prev)}
            className="w-full sm:w-auto"
          >
            {showPending ? "Ẩn danh sách" : "Xem yêu cầu"}
          </Button>
        </UICard>
      )}

      {showPending && (
        <GroupSection
          title="Đang chờ duyệt"
          data={pendingMembers}
          myRole={myRole}
          isPendingSection={true}
          onRefresh={refresh}
        />
      )}

      <GroupSection
        title="Chủ sở hữu"
        data={ownerMembers}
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
            <strong className="font-medium text-ink">{confirmDelete.name}</strong> ra
            khỏi lớp học không? Hành động này không thể hoàn tác.
          </>
        }
        confirmText="Xác nhận xóa"
      />
    </div>
  );
};
