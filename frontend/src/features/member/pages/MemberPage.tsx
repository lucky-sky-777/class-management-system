import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Badge, Button, Icons, Skeleton, UICard, UISectionHeader } from "@/components/lg";
import { useMembers } from "@features/member/hooks/useMembers";
import { useAuth } from "@features/auth";
import { memberAPI } from "@features/member/api";
import { GroupSection } from "@features/member/pages/GroupSection";
import type { Member, MemberRole } from "@features/member/types";
import { useToastStore } from "@app/store";
import { ToastType, PermissionCode } from "@shared/domain/enums";
import { MemberPermissionsModal } from "@features/member/pages/MemberPermissionsModal";
import { Modal } from "@shared/components/ui/Modal";
import { useFriendBatchStatus } from "@features/friend";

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
  }>({
    isOpen: false,
    userId: null,
  });

  const handleKick = (userId: number) => {
    setConfirmDelete({ isOpen: true, userId });
  };

  const executeKick = async () => {
    if (!confirmDelete.userId) return;
    try {
      await memberAPI.kickMember(classId!, confirmDelete.userId);
      showToast("Đã xóa thành viên khỏi lớp!", ToastType.SUCCESS);
      refresh(true);
    } catch {
      showToast("Lỗi khi xóa thành viên", ToastType.ERROR);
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
        `Đã phân quyền thành công cho ${selectedMember.displayName}`,
        ToastType.SUCCESS,
      );
      setIsPermissionsModalOpen(false);
      refresh(true);
    } catch (error) {
      console.error("Lỗi khi lưu phân quyền:", error);
      showToast("Có lỗi xảy ra khi lưu phân quyền chi tiết.", ToastType.ERROR);
    } finally {
      setIsSubmittingPermissions(false);
    }
  };

  const isAdminOrHasPermissions = (m: Member) => {
    if (m.role === "CLASS_ADMIN" || m.role === "OWNER") return true;
    return (m.permissions?.length ?? 0) > 0;
  };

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

  if (!classInfo || isLoading) {
    return (
      <div className="mx-auto flex w-full max-w-text flex-col gap-app-gap">
        {[0, 1, 2].map((i) => (
          <UICard key={i} className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-pill" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </UICard>
        ))}
      </div>
    );
  }

  const pendingMembers = members.filter((m) => m.role === "PENDING");
  const isPrivateClass =
    classInfo.type === "PRIVATE" || classInfo.privacy === "PRIVATE";

  return (
    <div className="mx-auto flex w-full max-w-[48rem] flex-col gap-6">
      <UISectionHeader
        title="Thành viên lớp học"
        description={`Lớp: ${classInfo.name} · Mã lớp: ${classInfo.code}`}
        action={
          <span className="text-ui-subhead tabular-nums text-ink-2">
            {activeMembers.length} thành viên
          </span>
        }
      />

      {(myRole === "OWNER" || myRole === "CLASS_ADMIN") && isPrivateClass && (
        <UICard className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-ui-control bg-warning/15 text-warning-text">
              <Icons.UserPlus size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-ui-headline text-ink">Yêu cầu tham gia</p>
                <Badge tone={pendingMembers.length > 0 ? "warning" : "neutral"} dot={false}>
                  {pendingMembers.length}
                </Badge>
              </div>
              <p className="text-ui-callout text-ink-2">
                Có {pendingMembers.length} thành viên đang chờ bạn phê duyệt.
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="ui"
            onClick={() => setShowPending((prev) => !prev)}
          >
            {showPending ? "Đóng danh sách" : "Xem ngay"}
          </Button>
        </UICard>
      )}

      {showPending && (
        <GroupSection
          title="Đang chờ duyệt"
          data={pendingMembers}
          tone="warning"
          myRole={myRole}
          isPendingSection={true}
          onRefresh={refresh}
        />
      )}

      <GroupSection
        title="Chủ sở hữu"
        data={ownerMembers}
        tone="danger"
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
        tone="info"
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
        tone="success"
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

      <Modal
        isOpen={confirmDelete.isOpen}
        onClose={() => setConfirmDelete({ isOpen: false, userId: null })}
        title="Xác nhận xóa thành viên?"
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
            <Button type="button" variant="destructive" size="ui" onClick={executeKick}>
              Xác nhận xóa
            </Button>
          </div>
        }
      >
        <p className="text-ui-body text-ink-2">
          Bạn có chắc chắn muốn xóa thành viên này khỏi lớp học không? Hành động này
          không thể hoàn tác.
        </p>
      </Modal>
    </div>
  );
};
