import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Icons } from "@/components/lg";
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
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  PageHeader,
  Tabs,
  type TabItem,
} from "@shared/components/ui";

const isAdminOrHasPermissions = (m: Member) => {
  if (m.role === "CLASS_ADMIN" || m.role === "OWNER") return true;
  return (m.permissions?.length ?? 0) > 0;
};

type MemberFilterKey = "ALL" | "PENDING" | "ADMIN" | "MEMBER";

export const MemberPage = () => {
  const { classId } = useParams<{ classId: string }>();
  const { user } = useAuth();
  const [roleFilter, setRoleFilter] = useState<MemberFilterKey>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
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
  const pendingMembers = useMemo(
    () => members.filter((m) => m.role === "PENDING"),
    [members],
  );
  const ownerAndAdminMembers = useMemo(
    () => activeMembers.filter((m) => isAdminOrHasPermissions(m)),
    [activeMembers],
  );
  const regularMembers = useMemo(
    () => activeMembers.filter((m) => !isAdminOrHasPermissions(m)),
    [activeMembers],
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

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredPending = useMemo(() => {
    if (!normalizedQuery) return pendingMembers;
    return pendingMembers.filter(
      (m) =>
        (m.displayName || "").toLowerCase().includes(normalizedQuery) ||
        (m.username || "").toLowerCase().includes(normalizedQuery),
    );
  }, [pendingMembers, normalizedQuery]);

  const filteredAdmins = useMemo(() => {
    if (!normalizedQuery) return ownerAndAdminMembers;
    return ownerAndAdminMembers.filter(
      (m) =>
        (m.displayName || "").toLowerCase().includes(normalizedQuery) ||
        (m.username || "").toLowerCase().includes(normalizedQuery),
    );
  }, [ownerAndAdminMembers, normalizedQuery]);

  const filteredRegular = useMemo(() => {
    if (!normalizedQuery) return regularMembers;
    return regularMembers.filter(
      (m) =>
        (m.displayName || "").toLowerCase().includes(normalizedQuery) ||
        (m.username || "").toLowerCase().includes(normalizedQuery),
    );
  }, [regularMembers, normalizedQuery]);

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

  const tabs: TabItem<MemberFilterKey>[] = [
    { id: "ALL", label: "Tất cả", count: activeMembers.length },
    ...(canApproveRequests && isPrivateClass
      ? [{ id: "PENDING" as const, label: "Chờ duyệt", count: pendingMembers.length }]
      : []),
    { id: "ADMIN", label: "Quản trị & Ban cán sự", count: ownerAndAdminMembers.length },
    { id: "MEMBER", label: "Thành viên", count: regularMembers.length },
  ];

  const showPendingBanner =
    canApproveRequests &&
    isPrivateClass &&
    pendingMembers.length > 0 &&
    roleFilter !== "PENDING";

  const visibleCount =
    roleFilter === "PENDING"
      ? filteredPending.length
      : roleFilter === "ADMIN"
        ? filteredAdmins.length
        : roleFilter === "MEMBER"
          ? filteredRegular.length
          : filteredAdmins.length + filteredRegular.length;

  return (
    <div className="space-y-5">
      <PageHeader
        headingAs="h2"
        title="Thành viên & Phân quyền"
        description={
          <>
            Quản lý danh sách thành viên lớp{" "}
            <strong className="font-medium text-ink">{classInfo.name}</strong> · Mã{" "}
            <span className="font-mono tabular-nums text-ink">{classInfo.code}</span>
          </>
        }
        meta={
          <span className="rounded-pill bg-surface-2 px-2 py-0.5 text-ui-caption tabular-nums text-ink-2">
            {activeMembers.length} thành viên
          </span>
        }
      />

      {showPendingBanner && (
        <div className="flex flex-col justify-between gap-3 rounded-ui-card border border-warning/30 bg-warning/8 px-4 py-3 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-center gap-2.5">
            <Icons.Clock size={18} className="shrink-0 text-warning-text" />
            <p className="text-ui-callout text-ink">
              Có{" "}
              <strong className="font-semibold tabular-nums">
                {pendingMembers.length} yêu cầu tham gia
              </strong>{" "}
              đang chờ phê duyệt.
            </p>
            <Badge variant="warning">Cần xử lý</Badge>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setRoleFilter("PENDING")}
          >
            Xem yêu cầu chờ duyệt
          </Button>
        </div>
      )}

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <Tabs
          items={tabs}
          value={roleFilter}
          onChange={setRoleFilter}
          ariaLabel="Lọc theo vai trò thành viên"
          className="sm:flex-1"
        />

        <div className="w-full sm:w-64">
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm tên hoặc @username…"
            aria-label="Tìm kiếm thành viên"
            leftIcon={<Icons.Search size={15} />}
          />
        </div>
      </div>

      {visibleCount === 0 && searchQuery.trim() ? (
        <div className="rounded-ui-card border border-hairline bg-surface">
          <EmptyState
            icon={<Icons.Search size={22} />}
            title="Không tìm thấy thành viên"
            description={`Không có thành viên nào khớp với “${searchQuery.trim()}”.`}
            action={
              <Button variant="outline" size="sm" onClick={() => setSearchQuery("")}>
                Xóa tìm kiếm
              </Button>
            }
          />
        </div>
      ) : (
        <div className="space-y-5">
          {roleFilter === "PENDING" && (
            <GroupSection
              title="Yêu cầu chờ duyệt"
              data={filteredPending}
              myRole={myRole}
              isPendingSection={true}
              onRefresh={refresh}
            />
          )}

          {(roleFilter === "ALL" || roleFilter === "ADMIN") &&
            filteredAdmins.length > 0 && (
              <GroupSection
                title="Chủ lớp & Quản trị viên"
                data={filteredAdmins}
                myRole={myRole}
                onKick={handleKick}
                onManagePermissions={handleManagePermissionsClick}
                onRefresh={refresh}
                friendStatusMap={friendStatusMap}
                onFriendStatusChange={updateFriendStatusLocal}
              />
            )}

          {(roleFilter === "ALL" || roleFilter === "MEMBER") && (
            <GroupSection
              title="Thành viên"
              data={filteredRegular}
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
            <strong className="font-medium text-ink">{confirmDelete.name}</strong> ra
            khỏi lớp học không? Hành động này không thể hoàn tác.
          </>
        }
        confirmText="Xác nhận xóa"
      />
    </div>
  );
};
