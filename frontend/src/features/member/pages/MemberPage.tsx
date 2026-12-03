import { useState } from "react";
import { useParams } from "react-router-dom";
import { useMembers } from "@features/member/hooks/useMembers";
import { useAuth } from "@features/auth";
import { memberAPI } from "@features/member/api";
import { UserCheck } from "lucide-react";
import { GroupSection } from "@features/member/pages/GroupSection";
import type { Member, MemberRole } from "@features/member/types";
import { useToastStore } from "@app/store";
import { ToastType, PermissionCode } from "@shared/domain/enums";
import { MemberPermissionsModal } from "@features/member/pages/MemberPermissionsModal";
import { ConfirmModal } from "@shared/components/ui/ConfirmModal";
import { PageLoader } from "@shared/components/ui/PageLoader";
import { Button } from "@shared/components/Button";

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

  const ownerMembers = activeMembers.filter((m) => m.role === "OWNER");
  const adminMembers = activeMembers.filter(
    (m) => m.role !== "OWNER" && isAdminOrHasPermissions(m),
  );
  const regularMembers = activeMembers.filter(
    (m) => m.role !== "OWNER" && !isAdminOrHasPermissions(m),
  );

  if (!classInfo || isLoading) {
    return <PageLoader label="Đang tải danh sách thành viên…" />;
  }

  const pendingMembers = members.filter((m) => m.role === "PENDING");
  const isPrivateClass =
    classInfo.type === "PRIVATE" || classInfo.privacy === "PRIVATE";

  return (
    <div className="max-w-3xl mx-auto py-4 sm:py-6 space-y-8 animate-fade-in">
      <header className="space-y-1">
        <h1 className="text-2xl font-serif font-semibold text-[var(--ink-1)] tracking-tight">
          Thành viên lớp học
        </h1>
        <p className="text-sm text-[var(--ink-2)]">
          Lớp: <strong className="text-[var(--ink-1)]">{classInfo.name}</strong>{" "}
          · Mã lớp:{" "}
          <span className="font-mono text-xs bg-[var(--bg-surface-2)] px-1.5 py-0.5 rounded border border-[var(--rule)]">
            {classInfo.code}
          </span>
        </p>
      </header>

      {(myRole === "OWNER" || myRole === "CLASS_ADMIN") && isPrivateClass && (
        <div className="p-4 sm:p-5 bg-[var(--amber-fill)] border border-[var(--amber-border)] rounded-[var(--r-xl)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className="p-2.5 bg-[var(--bg-surface)] text-[var(--amber-text)] rounded-[var(--r-lg)] border border-[var(--amber-border)] shrink-0"
              aria-hidden="true"
            >
              <UserCheck size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[var(--amber-text)]">
                Yêu cầu tham gia
              </h2>
              <p className="text-xs text-[var(--ink-2)] mt-0.5 tabular-nums">
                Có {pendingMembers.length} thành viên đang chờ phê duyệt.
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowPending(!showPending)}
            className="w-full sm:w-auto shrink-0 border-[var(--amber-border)] text-[var(--amber-text)]"
          >
            {showPending ? "Đóng danh sách" : "Xem danh sách"}
          </Button>
        </div>
      )}

      {showPending && (
        <div className="animate-fade-in">
          <GroupSection
            title="Đang chờ duyệt"
            data={pendingMembers}
            borderColor="var(--amber-border)"
            textColor="var(--amber-text)"
            myRole={myRole}
            isPendingSection={true}
            onRefresh={refresh}
          />
        </div>
      )}

      <GroupSection
        title="Chủ sở hữu"
        data={ownerMembers}
        borderColor="var(--red-border)"
        textColor="var(--red-text)"
        myRole={myRole}
        onKick={handleKick}
        onManagePermissions={handleManagePermissionsClick}
        onRefresh={refresh}
      />

      <GroupSection
        title="Quản trị viên"
        data={adminMembers}
        borderColor="var(--primary-border)"
        textColor="var(--primary-text)"
        myRole={myRole}
        onKick={handleKick}
        onManagePermissions={handleManagePermissionsClick}
        onRefresh={refresh}
      />

      <GroupSection
        title="Thành viên"
        data={regularMembers}
        borderColor="var(--green-border)"
        textColor="var(--green-text)"
        myRole={myRole}
        onKick={handleKick}
        onManagePermissions={handleManagePermissionsClick}
        onRefresh={refresh}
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
        onClose={() => setConfirmDelete({ isOpen: false, userId: null })}
        onConfirm={executeKick}
        title="Xác nhận xóa thành viên"
        description="Bạn có chắc chắn muốn xóa thành viên này khỏi lớp học? Hành động này không thể hoàn tác."
        confirmText="Xóa thành viên"
        variant="danger"
      />
    </div>
  );
};
