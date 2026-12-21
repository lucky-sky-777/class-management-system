import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import * as Icons from "@/components/lg/icons";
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
  Card,
  ConfirmModal,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  SearchInput,
  Tabs,
  type TabItem,
} from "@shared/components/ui";

type MemberTab = "ALL" | "ADMIN" | "MEMBER" | "PENDING";

const isAdminOrHasPermissions = (m: Member) => {
  if (m.role === "CLASS_ADMIN" || m.role === "OWNER") return true;
  return (m.permissions?.length ?? 0) > 0;
};

export const MemberPage = () => {
  const { classId } = useParams<{ classId: string }>();
  const { user } = useAuth();
  const { classInfo, members, isLoading, myRole, refresh } = useMembers(
    classId!,
    user?.id,
  );
  const showToast = useToastStore((state) => state.showToast);

  const [activeTab, setActiveTab] = useState<MemberTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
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

  const isPrivateClass =
    classInfo?.type === "PRIVATE" || classInfo?.privacy === "PRIVATE";
  const canApproveRequests = myRole === "OWNER" || myRole === "CLASS_ADMIN";

  const matchesSearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (m: Member) => {
      if (!q) return true;
      return (
        (m.displayName || "").toLowerCase().includes(q) ||
        (m.username || "").toLowerCase().includes(q)
      );
    };
  }, [searchQuery]);

  const ownerMembers = useMemo(
    () => activeMembers.filter((m) => m.role === "OWNER" && matchesSearch(m)),
    [activeMembers, matchesSearch],
  );
  const adminMembers = useMemo(
    () =>
      activeMembers.filter(
        (m) =>
          m.role !== "OWNER" && isAdminOrHasPermissions(m) && matchesSearch(m),
      ),
    [activeMembers, matchesSearch],
  );
  const regularMembers = useMemo(
    () =>
      activeMembers.filter(
        (m) =>
          m.role !== "OWNER" && !isAdminOrHasPermissions(m) && matchesSearch(m),
      ),
    [activeMembers, matchesSearch],
  );
  const pendingMembers = useMemo(
    () => members.filter((m) => m.role === "PENDING" && matchesSearch(m)),
    [members, matchesSearch],
  );

  const totalAdminCount = useMemo(
    () => activeMembers.filter((m) => isAdminOrHasPermissions(m)).length,
    [activeMembers],
  );
  const totalRegularCount = useMemo(
    () =>
      activeMembers.filter(
        (m) => m.role !== "OWNER" && !isAdminOrHasPermissions(m),
      ).length,
    [activeMembers],
  );
  const totalPendingCount = useMemo(
    () => members.filter((m) => m.role === "PENDING").length,
    [members],
  );

  const tabs: TabItem<MemberTab>[] = useMemo(
    () => [
      { id: "ALL", label: "Tất cả", count: activeMembers.length },
      { id: "ADMIN", label: "Ban quản trị", count: totalAdminCount },
      { id: "MEMBER", label: "Thành viên", count: totalRegularCount },
      ...(canApproveRequests && isPrivateClass
        ? [
            {
              id: "PENDING" as const,
              label: "Chờ duyệt",
              count: totalPendingCount,
            },
          ]
        : []),
    ],
    [
      activeMembers.length,
      totalAdminCount,
      totalRegularCount,
      totalPendingCount,
      canApproveRequests,
      isPrivateClass,
    ],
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

  const hasAnyVisibleMember =
    (activeTab === "ALL" &&
      (ownerMembers.length > 0 ||
        adminMembers.length > 0 ||
        regularMembers.length > 0)) ||
    (activeTab === "ADMIN" &&
      (ownerMembers.length > 0 || adminMembers.length > 0)) ||
    (activeTab === "MEMBER" && regularMembers.length > 0) ||
    (activeTab === "PENDING" && pendingMembers.length > 0);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Thành viên lớp học"
        description={
          <>
            {activeMembers.length} thành viên chính thức trong{" "}
            <strong className="font-medium text-ink">{classInfo.name}</strong>.
          </>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          items={tabs}
          value={activeTab}
          onChange={setActiveTab}
          ariaLabel="Lọc danh sách thành viên"
          className="flex-1"
        />

        <div className="w-full sm:w-64 sm:shrink-0">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Tìm tên thành viên…"
          />
        </div>
      </div>

      {!hasAnyVisibleMember ? (
        <Card>
          <EmptyState
            icon={<Icons.Users size={20} />}
            title={
              activeTab === "PENDING"
                ? "Không có yêu cầu chờ duyệt"
                : "Không tìm thấy thành viên phù hợp"
            }
            description={
              searchQuery
                ? "Thử xóa từ khóa tìm kiếm để xem toàn bộ danh sách."
                : "Danh sách hiện đang trống."
            }
          />
        </Card>
      ) : (
        <div className="space-y-5">
          {activeTab === "PENDING" && canApproveRequests && isPrivateClass && (
            <GroupSection
              title="Yêu cầu tham gia chờ duyệt"
              data={pendingMembers}
              myRole={myRole}
              isPendingSection={true}
              onRefresh={refresh}
            />
          )}

          {(activeTab === "ALL" || activeTab === "ADMIN") &&
            ownerMembers.length > 0 && (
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
            )}

          {(activeTab === "ALL" || activeTab === "ADMIN") &&
            adminMembers.length > 0 && (
              <GroupSection
                title="Quản trị viên & Phân quyền"
                data={adminMembers}
                myRole={myRole}
                onKick={handleKick}
                onManagePermissions={handleManagePermissionsClick}
                onRefresh={refresh}
                friendStatusMap={friendStatusMap}
                onFriendStatusChange={updateFriendStatusLocal}
              />
            )}

          {(activeTab === "ALL" || activeTab === "MEMBER") &&
            regularMembers.length > 0 && (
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
            )}
        </div>
      )}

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
            <strong className="font-semibold text-ink">{confirmDelete.name}</strong>{" "}
            ra khỏi lớp học không? Hành động này không thể hoàn tác.
          </>
        }
        confirmText="Xác nhận xóa"
      />
    </div>
  );
};
