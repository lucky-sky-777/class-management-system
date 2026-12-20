import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Badge, Button, Icons } from "@/components/lg";
import { Avatar } from "@shared/components/ui/Avatar";
import { Modal } from "@shared/components/ui/Modal";
import { memberAPI } from "@features/member/api";
import type { Member, MemberRole } from "@features/member/types";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { FriendshipButton, type FriendshipStatusType } from "@features/friend";

interface MemberItemProps {
  member: Member & {
    user_display_name?: string;
    avatar_url?: string;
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

const PERMISSION_LABELS: Record<string, string> = {
  MANAGE_MEMBER: "Quản lý thành viên",
  MANAGE_DIRECTORY: "Quản lý thư mục",
  MANAGE_DOCUMENT: "Quản lý tài liệu",
};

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
  const [confirmReject, setConfirmReject] = useState(false);

  const name = member.displayName || member.user_display_name || "Thành viên";
  const avatarSrc = member.user_avatar_url || member.avatar_url;
  const joinedDate = member.joinedAt || member.joined_at;

  const handleApprove = async () => {
    if (!member.requestId) return;
    try {
      await memberAPI.approveRequest(classId!, member.requestId);
      showToast("Đã duyệt thành viên!", ToastType.SUCCESS);
      onRefresh?.(true);
    } catch {
      showToast("Lỗi duyệt thành viên.", ToastType.ERROR);
    }
  };

  const handleReject = async () => {
    if (!member.requestId) return;
    try {
      await memberAPI.rejectRequest(classId!, member.requestId);
      showToast("Đã từ chối.", ToastType.INFO);
      onRefresh?.(true);
    } catch {
      showToast("Có lỗi xảy ra.", ToastType.ERROR);
    } finally {
      setConfirmReject(false);
    }
  };

  return (
    <>
      <div className="group flex items-center justify-between gap-3 px-card-ui py-3 transition-colors hover:bg-ink/[0.025]">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar
            src={avatarSrc ?? undefined}
            name={name}
            size="md"
            onClick={() => member.userId && navigate(`/profile/${member.userId}`)}
          />

          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => member.userId && navigate(`/profile/${member.userId}`)}
              className="block max-w-full truncate text-left text-ui-headline text-ink transition-colors hover:text-accent-strong"
            >
              {name}
            </button>

            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              {joinedDate && (
                <span className="text-ui-caption tabular-nums text-ink-2">
                  {isPending ? "Yêu cầu: " : "Tham gia: "}
                  {joinedDate}
                </span>
              )}

              {member.role !== "CLASS_MEMBER" && !isPending && (
                <Badge tone="neutral" dot={false}>
                  {member.role === "OWNER" ? "Chủ lớp" : "Quản trị viên"}
                </Badge>
              )}

              {Array.isArray(member.permissions) &&
                member.permissions.map((perm) => (
                  <Badge key={perm} tone="info" dot={false}>
                    {PERMISSION_LABELS[perm] || perm.replace("MANAGE_", "")}
                  </Badge>
                ))}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {!isPending && friendshipStatus && member.userId && (
            <FriendshipButton
              targetUserId={Number(member.userId)}
              status={friendshipStatus}
              onStatusChange={(nextStatus) =>
                onFriendStatusChange?.(Number(member.userId), nextStatus)
              }
              size="sm"
            />
          )}

          {isPending ? (
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="secondary"
                size="icon-ui"
                onClick={handleApprove}
                aria-label="Phê duyệt"
                className="text-success-text"
              >
                <Icons.Check size={16} />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-ui"
                onClick={() => setConfirmReject(true)}
                aria-label="Từ chối"
                className="text-danger-text"
              >
                <Icons.X size={16} />
              </Button>
            </div>
          ) : (
            (myRole === "OWNER" || myRole === "CLASS_ADMIN") &&
            member.role !== "OWNER" && (
              <div className="flex items-center gap-0.5 sm:opacity-0 sm:group-hover:opacity-100">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-ui"
                  onClick={() => onManagePermissions?.(member)}
                  aria-label="Phân quyền chi tiết"
                >
                  <Icons.ShieldCheck size={16} />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-ui"
                  onClick={() => onKick?.(member.userId)}
                  aria-label="Mời ra khỏi lớp"
                  className="text-ink-2 hover:text-danger-text"
                >
                  <Icons.UserMinus size={16} />
                </Button>
              </div>
            )
          )}
        </div>
      </div>

      <Modal
        isOpen={confirmReject}
        onClose={() => setConfirmReject(false)}
        title="Từ chối yêu cầu tham gia?"
        footer={
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="ui"
              onClick={() => setConfirmReject(false)}
            >
              Hủy
            </Button>
            <Button type="button" variant="destructive" size="ui" onClick={handleReject}>
              Từ chối
            </Button>
          </div>
        }
      >
        <p className="text-ui-body text-ink-2">
          Từ chối yêu cầu tham gia lớp của{" "}
          <span className="font-medium text-ink">{name}</span>?
        </p>
      </Modal>
    </>
  );
};
