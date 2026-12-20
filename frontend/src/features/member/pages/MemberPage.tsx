// src/features/member/pages/MemberPage.tsx
import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useMembers } from "@features/member/hooks/useMembers";
import { useAuth } from "@features/auth";
import { memberAPI } from "@features/member/api";
import { UserCheck, AlertTriangle } from "lucide-react";
import { GroupSection } from "@features/member/components/GroupSection";
import type { Member, MemberRole } from "@features/member/types";
import { useToastStore } from "@app/store";
import { ToastType, PermissionCode } from "@shared/domain/enums";
import { MemberPermissionsModal } from "@features/member/components/MemberPermissionsModal";
import { createPortal } from "react-dom";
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

  // State quản lý Modal phân quyền
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [isSubmittingPermissions, setIsSubmittingPermissions] = useState(false);

  //state quản lý modal xác nhận xóa thành viên khỏi lớp
  const [confirmDelete, setConfirmDelete] = useState<{
    isOpen: boolean;
    userId: number | null;
  }>({
    isOpen: false,
    userId: null,
  });

  // Hàm trigger mở modal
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

  // Mở Modal Phân quyền chi tiết
  const handleManagePermissionsClick = (member: Member) => {
    setSelectedMember(member);
    setIsPermissionsModalOpen(true);
  };

  // Lưu quyền hạn chi tiết từ Modal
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

  // 1. Định nghĩa logic xác định xem ai là "Quản trị viên"
  const isAdminOrHasPermissions = (m: Member) => {
    // 1. Kiểm tra role cứng
    if (m.role === "CLASS_ADMIN" || m.role === "OWNER") return true;

    // 2. Kiểm tra permissions an toàn:
    // Dùng optional chaining (?.) để lấy length.
    // Nếu không có permissions thì nó trả về undefined, so sánh với > 0 sẽ là false.
    return (m.permissions?.length ?? 0) > 0;
  };

  // 2. Chia lại danh sách thành viên
  const activeMembers = members.filter((m) => m.role !== "PENDING");

  const activeMemberIds = useMemo(
    () => activeMembers.map((m) => Number(m.userId)).filter((id) => !Number.isNaN(id) && id > 0),
    [activeMembers]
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

  // --- KIỂM TRA ĐIỀU KIỆN RENDER ---
  if (!classInfo || isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="animate-in fade-in duration-300 flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[var(--warm-400)]"></div>
          <p className="text-ink-2 text-sm font-medium">
            Đang tải danh sách thành viên...
          </p>
        </div>
      </div>
    );
  }

  const pendingMembers = members.filter((m) => m.role === "PENDING");
  const isPrivateClass =
    classInfo.type === "PRIVATE" || classInfo.privacy === "PRIVATE";

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 bg-[var(--bg-paper)] min-h-screen transition-colors duration-300">
      <header className="mb-10">
        <h2 className="text-2xl font-black text-[var(--ink-1)] uppercase tracking-tight">
          Thành viên lớp học
        </h2>
        <p className="text-[var(--ink-3)] text-sm font-medium">
          Lớp: {classInfo.name} (Mã lớp: {classInfo.code})
        </p>
      </header>

      {/* Banner duyệt thành viên cho Private Class */}
      {(myRole === "OWNER" || myRole === "CLASS_ADMIN") && isPrivateClass && (
        <div className="mb-10 p-5 bg-[var(--amber-fill)] border border-[var(--amber-border)] rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-[var(--bg-surface)] text-[var(--amber-text)] rounded-xl shadow-sm">
              <UserCheck size={24} />
            </div>
            <div>
              <h4 className="font-bold text-[var(--amber-text)] text-sm uppercase tracking-wide">
                Yêu cầu tham gia
              </h4>
              <p className="text-xs text-[var(--ink-2)] font-medium">
                Có {pendingMembers.length} thành viên đang chờ bạn phê duyệt.
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowPending(!showPending)}
            className="w-full sm:w-auto px-6 py-2.5 bg-[var(--amber-text)] text-white text-xs font-black rounded-xl hover:opacity-90 transition-all uppercase tracking-wider shadow-md"
          >
            {showPending ? "Đóng danh sách" : "Xem ngay"}
          </button>
        </div>
      )}

      {/* Khu vực chờ duyệt */}
      {showPending && (
        <div className="mb-10 animate-in fade-in slide-in-from-top-2 duration-300">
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

      {/* Nhóm 1: Chủ sở hữu */}
      <GroupSection
        title="Chủ sở hữu"
        data={ownerMembers}
        borderColor="var(--red-border)"
        textColor="var(--red-text)"
        myRole={myRole}
        onKick={handleKick}
        onManagePermissions={handleManagePermissionsClick}
        onRefresh={refresh}
        friendStatusMap={friendStatusMap}
        onFriendStatusChange={updateFriendStatusLocal}
      />

      {/* Nhóm 2: Quản trị viên */}
      <GroupSection
        title="Quản trị viên"
        data={adminMembers}
        borderColor="var(--warm-border)"
        textColor="var(--warm-600)"
        myRole={myRole}
        onKick={handleKick}
        onManagePermissions={handleManagePermissionsClick}
        onRefresh={refresh}
        friendStatusMap={friendStatusMap}
        onFriendStatusChange={updateFriendStatusLocal}
      />

      {/* Nhóm 3: Thành viên thường */}
      <GroupSection
        title="Thành viên"
        data={regularMembers}
        borderColor="var(--green-border)"
        textColor="var(--green-text)"
        myRole={myRole}
        onKick={handleKick}
        onManagePermissions={handleManagePermissionsClick}
        onRefresh={refresh}
        friendStatusMap={friendStatusMap}
        onFriendStatusChange={updateFriendStatusLocal}
      />

      {/* Modal phân quyền chi tiết */}
      <MemberPermissionsModal
        isOpen={isPermissionsModalOpen}
        onClose={() => setIsPermissionsModalOpen(false)}
        member={selectedMember}
        onSave={handleSavePermissions}
        isSubmitting={isSubmittingPermissions}
      />

      {/* MODAL XÁC NHẬN XÓA THÀNH VIÊN */}
      {confirmDelete.isOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={() => setConfirmDelete({ isOpen: false, userId: null })}
          >
            <div
              className="bg-[var(--bg-surface)] w-full max-w-sm rounded-3xl border border-[var(--ink-1)]/20 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.35)] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Phần nội dung với dải màu gradient đỏ nhẹ phía trên */}
              <div className="p-6 pb-5 bg-gradient-to-b from-[var(--red)]/12 via-[var(--red)]/4 to-transparent">
                <div className="w-12 h-12 rounded-2xl bg-[var(--red-fill)] text-[var(--red-text)] border border-[var(--ink-1)]/15 flex items-center justify-center mb-4">
                  <AlertTriangle size={22} />
                </div>

                <h3 className="text-lg font-extrabold text-[var(--ink-1)] tracking-tight mb-1.5">
                  Xác nhận xóa thành viên?
                </h3>

                <p className="text-[var(--ink-2)] text-xs leading-relaxed">
                  Bạn có chắc chắn muốn xóa thành viên này khỏi lớp học không?
                  Hành động này không thể hoàn tác.
                </p>
              </div>

              {/* Footer chia 2 nút cân đối */}
              <div className="px-6 pb-6 pt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setConfirmDelete({ isOpen: false, userId: null })
                  }
                  className="w-full py-2.5 text-xs font-bold text-[var(--ink-1)] bg-[var(--bg-surface-2)] hover:opacity-80 border border-[var(--ink-1)]/15 rounded-xl transition-all"
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  onClick={executeKick}
                  className="w-full py-2.5 text-xs font-bold text-white bg-[var(--red)] hover:bg-[var(--red-text)] border border-[var(--ink-1)]/20 rounded-xl transition-all active:scale-95"
                >
                  Xác nhận xóa
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};
