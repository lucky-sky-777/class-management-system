import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Icons } from "@/components/lg";
import { memberAPI } from "@features/member/api";
import type { Member, MemberRole } from "@features/member/types";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { Avatar, Badge, ConfirmModal } from "@shared/components/ui";
import { FriendshipButton, type FriendshipStatusType } from "@features/friend";

const PERMISSION_LABELS: Record<string, string> = {
  MANAGE_MEMBER: "Quản lý thành viên",
  MANAGE_DIRECTORY: "Quản lý thư mục",
  MANAGE_DOCUMENT: "Quản lý tài liệu",
};

interface MemberItemProps {
  member: Member & {
    user_display_name?: string;
    avatar_url?: string;
    avatarUrl?: string;
    user_avatar_url?: string;
    joined_at?: string;
  };
  myRole: MemberRole | "OWNER";
  onKick?: (userId: number) => void;
  onManagePermissions?: (member: Member) => void;
  isPending?: boolean;
  onRefresh?: (silent?: boolean) => void;
  friendshipStatus?: FriendshipStatusType;
  onFriendStatusChange?: (userId: number, status: FriendshipStatusType) => void;
}

export const MemberItem = ({
  member,
  myRole,
  onKick,
  onManagePermissions,
  isPending,
  onRefresh,
  friendshipStatus,
  onFriendStatusChange,
}: MemberItemProps) => {
  const { classId } = useParams<{ classId: string }>();
  const navigate = useNavigate();
  const showToast = useToastStore((state) => state.showToast);

  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const name = member.displayName || member.user_display_name || "Thành viên";
  const avatarSrc =
    member.user_avatar_url || member.avatarUrl || member.avatar_url || undefined;
  const joinedDate = member.joinedAt || member.joined_at;

  const handleOpenProfile = () => {
    if (member.userId) navigate(`/profile/${member.userId}`);
  };

  const handleApprove = async () => {
    if (!member.requestId || isBusy) return;
    setIsBusy(true);
    try {
      await memberAPI.approveRequest(classId!, member.requestId);
      showToast(`Đã duyệt ${name} vào lớp.`, ToastType.SUCCESS);
      onRefresh?.(true);
    } catch {
      showToast("Lỗi khi duyệt thành viên.", ToastType.ERROR);
    } finally {
      setIsBusy(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!member.requestId || isBusy) return;
    setIsBusy(true);
    try {
      await memberAPI.rejectRequest(classId!, member.requestId);
      showToast(`Đã từ chối yêu cầu của ${name}.`, ToastType.INFO);
      setIsRejectOpen(false);
      onRefresh?.(true);
    } catch {
      showToast("Có lỗi xảy ra khi từ chối.", ToastType.ERROR);
    } finally {
      setIsBusy(false);
    }
  };

  const canManage =
    !isPending &&
    (myRole === "OWNER" || myRole === "CLASS_ADMIN") &&
    member.role !== "OWNER";

  return (
    <>
      <div className="flex flex-col justify-between gap-3 px-card-ui py-3 transition-colors duration-fast hover:bg-ink/[0.025] sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar
            src={avatarSrc}
            name={name}
            size="md"
            onClick={handleOpenProfile}
          />

          <div className="min-w-0 flex-1 space-y-1">
            <button
              type="button"
              onClick={handleOpenProfile}
              className="block max-w-full truncate text-left text-ui-headline text-ink hover:text-accent-strong"
            >
              {name}
            </button>

            <div className="flex flex-wrap items-center gap-1.5">
              {joinedDate && (
                <span className="text-ui-caption tabular-nums text-ink-2">
                  {isPending ? "Yêu cầu:" : "Tham gia:"} {joinedDate}
                </span>
              )}

              {member.role !== "CLASS_MEMBER" && !isPending && (
                <Badge variant={member.role === "OWNER" ? "danger" : "info"}>
                  {member.role === "OWNER" ? "Chủ lớp" : "Quản trị viên"}
                </Badge>
              )}

              {Array.isArray(member.permissions) &&
                member.permissions.map((perm) => (
                  <Badge key={perm} variant="neutral">
                    {PERMISSION_LABELS[perm] || perm.replace("MANAGE_", "")}
                  </Badge>
                ))}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2">
          {!isPending && friendshipStatus && member.userId && (
            <FriendshipButton
              targetUserId={Number(member.userId)}
              targetName={name}
              status={friendshipStatus}
              onStatusChange={(nextStatus) =>
                onFriendStatusChange?.(Number(member.userId), nextStatus)
              }
              size="sm"
            />
          )}

          {isPending ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={isBusy}
                onClick={handleApprove}
                aria-label={`Duyệt ${name}`}
                title="Duyệt vào lớp"
                className="lg-toolbar__btn lg-hit text-success-text disabled:opacity-40"
              >
                <Icons.Check size={18} />
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setIsRejectOpen(true)}
                aria-label={`Từ chối ${name}`}
                title="Từ chối yêu cầu"
                className="lg-toolbar__btn lg-hit text-danger-text disabled:opacity-40"
              >
                <Icons.X size={18} />
              </button>
            </div>
          ) : canManage ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onManagePermissions?.(member)}
                aria-label={`Phân quyền cho ${name}`}
                title="Phân quyền chi tiết"
                className="lg-toolbar__btn lg-hit text-ink-2 hover:text-ink"
              >
                <Icons.Shield size={16} />
              </button>
              <button
                type="button"
                onClick={() => onKick?.(member.userId)}
                aria-label={`Xóa ${name} khỏi lớp`}
                title="Mời ra khỏi lớp"
                className="lg-toolbar__btn lg-hit text-ink-2 hover:text-danger-text"
              >
                <Icons.Error size={16} />
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <ConfirmModal
        isOpen={isRejectOpen}
        onClose={() => !isBusy && setIsRejectOpen(false)}
        onConfirm={handleConfirmReject}
        isLoading={isBusy}
        variant="danger"
        title="Từ chối yêu cầu tham gia?"
        description={
          <>
            Bạn có chắc chắn muốn từ chối yêu cầu tham gia lớp của{" "}
            <strong className="font-medium text-ink">{name}</strong> không?
          </>
        }
        confirmText="Từ chối"
      />
    </>
  );
};
