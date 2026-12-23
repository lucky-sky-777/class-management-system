import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useMembers } from "@features/member/hooks/useMembers";
import { useAuth } from "@features/auth";
import { memberAPI } from "@features/member/api";
import { GroupSection } from "@features/member/components/GroupSection";
import type { Member, MemberRole } from "@features/member/types";
import { useToastStore } from "@app/store";
import { ToastType, PermissionCode } from "@shared/domain/enums";
import { MemberPermissionsModal } from "@features/member/components/MemberPermissionsModal";
import { useFriendBatchStatus } from "@features/friend";
import { Icons } from "@shared/components/icons";
import {
  Card,
  ConfirmModal,
  EmptyState,
  ErrorState,
  LoadingState,
  SearchInput,
  SectionHeader,
  Tabs,
  type TabItem,
} from "@shared/components/ui";

type MemberTabKey = "ALL" | "ADMIN" | "MEMBER" | "PENDING";

const isAdminOrHasPermissions = (m: Member) => {
  if (m.role === "CLASS_ADMIN" || m.role === "OWNER") return true;
  return (m.permissions?.length ?? 0) > 0;
};

export const MemberPage = () => {
  const { classId } = useParams<{ classId: string }>();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<MemberTabKey>("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  const { classInfo, members, isLoading, myRole, canManageMembers, refresh } = useMembers(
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
      showToast("Đã xóa thành viên khỏi nhóm.", ToastType.SUCCESS);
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

  const query = searchTerm.trim().toLowerCase();
  const matchesQuery = (m: Member) => {
    if (!query) return true;
    return (
      (m.displayName || "").toLowerCase().includes(query) ||
      (m.username || "").toLowerCase().includes(query)
    );
  };

  const ownerMembers = activeMembers.filter(
    (m) => m.role === "OWNER" && matchesQuery(m),
  );
  const adminMembers = activeMembers.filter(
    (m) => m.role !== "OWNER" && isAdminOrHasPermissions(m) && matchesQuery(m),
  );
  const regularMembers = activeMembers.filter(
    (m) => m.role !== "OWNER" && !isAdminOrHasPermissions(m) && matchesQuery(m),
  );
  const pendingMembers = members.filter(
    (m) => m.role === "PENDING" && matchesQuery(m),
  );
  const totalPending = members.filter((m) => m.role === "PENDING").length;

  const isPrivateClass =
    classInfo?.type === "PRIVATE" || classInfo?.privacy === "PRIVATE";
  const canApproveRequests = canManageMembers;

  const tabs: TabItem<MemberTabKey>[] = [
    { id: "ALL", label: "Tất cả", count: activeMembers.length },
    {
      id: "ADMIN",
      label: "Quản trị",
      count: activeMembers.filter((m) => isAdminOrHasPermissions(m)).length,
    },
    {
      id: "MEMBER",
      label: "Thành viên",
      count: activeMembers.filter((m) => !isAdminOrHasPermissions(m)).length,
    },
    ...(canApproveRequests && isPrivateClass
      ? [{ id: "PENDING" as const, label: "Chờ duyệt", count: totalPending }]
      : []),
  ];

  if (isLoading) {
    return <LoadingState size="lg" label="Đang tải danh sách thành viên…" />;
  }

  if (!classInfo) {
    return (
      <div className="mx-auto max-w-md py-16">
        <ErrorState
          title="Không tìm thấy thông tin nhóm học"
          message="Vui lòng thử tải lại trang hoặc kiểm tra quyền truy cập của bạn."
          onRetry={() => refresh(false)}
        />
      </div>
    );
  }

  const hasAnyVisible =
    activeTab === "PENDING"
      ? pendingMembers.length > 0
      : activeTab === "ADMIN"
        ? ownerMembers.length + adminMembers.length > 0
        : activeTab === "MEMBER"
          ? regularMembers.length > 0
          : ownerMembers.length + adminMembers.length + regularMembers.length > 0;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Thành viên nhóm học"
        description={
          <>
            Quản lý vai trò, quyền hạn và yêu cầu tham gia nhóm{" "}
            <strong className="font-semibold text-ink">{classInfo.name}</strong>.
          </>
        }
        action={
          <span className="text-xs font-medium tabular-nums text-ink-2">
            {activeMembers.length} thành viên
          </span>
        }
      />

      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <Tabs
          items={tabs}
          value={activeTab}
          onChange={setActiveTab}
          variant="underline"
          ariaLabel="Lọc danh sách thành viên"
        />

        <div className="w-full md:w-72">
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Tìm theo tên hoặc @username…"
          />
        </div>
      </div>

      {!hasAnyVisible && query ? (
        <Card>
          <EmptyState
            icon={<Icons.Search size={20} />}
            title="Không tìm thấy thành viên"
            description={`Không có thành viên nào khớp với “${searchTerm.trim()}”.`}
          />
        </Card>
      ) : (
        <div className="space-y-6">
          {activeTab === "PENDING" && canApproveRequests && isPrivateClass && (
            <GroupSection
              title="Yêu cầu tham gia chờ duyệt"
              data={pendingMembers}
              myRole={myRole}
              isPendingSection={true}
              onRefresh={refresh}
            />
          )}

          {(activeTab === "ALL" || activeTab === "ADMIN") && (
            <>
              <GroupSection
                title="Chủ sở hữu"
                data={ownerMembers}
                myRole={myRole}
                onKick={canManageMembers ? handleKick : undefined}
                onManagePermissions={handleManagePermissionsClick}
                onRefresh={refresh}
                friendStatusMap={friendStatusMap}
                onFriendStatusChange={updateFriendStatusLocal}
              />

              <GroupSection
                title="Quản trị viên"
                data={adminMembers}
                myRole={myRole}
                onKick={canManageMembers ? handleKick : undefined}
                onManagePermissions={handleManagePermissionsClick}
                onRefresh={refresh}
                friendStatusMap={friendStatusMap}
                onFriendStatusChange={updateFriendStatusLocal}
              />
            </>
          )}

          {(activeTab === "ALL" || activeTab === "MEMBER") && (
            <GroupSection
              title="Thành viên"
              data={regularMembers}
              myRole={myRole}
              onKick={canManageMembers ? handleKick : undefined}
              onManagePermissions={handleManagePermissionsClick}
              onRefresh={refresh}
              friendStatusMap={friendStatusMap}
              onFriendStatusChange={updateFriendStatusLocal}
            />
          )}
        </div>
      )}

      <MemberPermissionsModal
        isOpen={isPermissionsModalOpen}
        onClose={() => setIsPermissionsModalOpen(false)}
        member={selectedMember}
        canAssignAdmin={myRole === "OWNER"}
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
        title="Xóa thành viên khỏi nhóm?"
        description={
          <>
            Bạn có chắc chắn muốn mời{" "}
            <strong className="font-semibold text-ink">{confirmDelete.name}</strong> ra
            khỏi nhóm học không? Hành động này không thể hoàn tác.
          </>
        }
        confirmText="Xác nhận xóa"
      />
    </div>
  );
};
