import { useState } from "react";
import { UserMinus, Check, X, Shield } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { memberAPI } from "@features/member/api";
import type { Member, MemberRole } from "@features/member/types";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { FriendshipButton, type FriendshipStatusType } from "@features/friend";
import { Avatar } from "@shared/components/ui/Avatar";
import { Badge } from "@shared/components/ui/Badge";
import { ConfirmDialog } from "@shared/components/ui/ConfirmDialog";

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
  const showToast = useToastStore((s) => s.showToast);
  const [confirmRejectOpen, setConfirmRejectOpen] = useState(false);

  const name = member.displayName || member.user_display_name || "Thành viên";
  const avatarSrc = member.user_avatar_url || member.avatar_url;
  const joinedDate = member.joinedAt || member.joined_at;

  const handleApprove = async () => {
    if (!member.requestId) return;
    try {
      await memberAPI.approveRequest(classId!, member.requestId);
      showToast("Đã duyệt thành viên.", ToastType.SUCCESS);
      onRefresh?.(true);
    } catch {
      showToast("Lỗi khi duyệt thành viên.", ToastType.ERROR);
    }
  };

  const handleReject = async () => {
    if (!member.requestId) return;
    try {
      await memberAPI.rejectRequest(classId!, member.requestId);
      showToast("Đã từ chối yêu cầu.", ToastType.INFO);
      setConfirmRejectOpen(false);
      onRefresh?.(true);
    } catch {
      showToast("Có lỗi xảy ra.", ToastType.ERROR);
    }
  };

  return (
    <>
      <div className="group flex items-center justify-between gap-3 py-3 px-3 rounded-[12px] hover:bg-[var(--bg-surface-2)]/70 transition-colors">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <Avatar
            src={avatarSrc}
            name={name}
            size="md"
            onClick={() => member.userId && navigate(`/profile/${member.userId}`)}
          />

          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => member.userId && navigate(`/profile/${member.userId}`)}
              className="text-left text-[14px] font-semibold text-[var(--ink-1)] hover:text-[var(--primary-text)] truncate block max-w-full transition-colors"
            >
              {name}
            </button>

            <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
              {joinedDate ? (
                <span className="text-[12px] text-[var(--ink-3)] whitespace-nowrap">
                  {isPending ? "Yêu cầu: " : "Tham gia: "}
                  {joinedDate}
                </span>
              ) : null}

              {member.role !== "CLASS_MEMBER" && !isPending ? (
                <Badge tone={member.role === "OWNER" ? "accent" : "neutral"}>
                  {member.role === "OWNER" ? "Chủ lớp" : "Quản trị viên"}
                </Badge>
              ) : null}

              {Array.isArray(member.permissions) &&
                member.permissions.map((perm) => (
                  <Badge key={perm} tone="neutral">
                    {PERMISSION_LABELS[perm] || perm}
                  </Badge>
                ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!isPending && friendshipStatus && member.userId ? (
            <FriendshipButton
              targetUserId={Number(member.userId)}
              status={friendshipStatus}
              onStatusChange={(nextStatus) =>
                onFriendStatusChange?.(Number(member.userId), nextStatus)
              }
              size="sm"
            />
          ) : null}

          {isPending ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleApprove}
                aria-label={`Duyệt ${name}`}
                className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--green-fill)] text-[var(--green-text)] hover:opacity-85 transition-opacity"
              >
                <Check size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmRejectOpen(true)}
                aria-label={`Từ chối ${name}`}
                className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--red-fill)] text-[var(--red-text)] hover:opacity-85 transition-opacity"
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          ) : (myRole === "OWNER" || myRole === "CLASS_ADMIN") &&
            member.role !== "OWNER" ? (
            <div className="flex items-center gap-0.5 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={() => onManagePermissions?.(member)}
                aria-label={`Phân quyền cho ${name}`}
                title="Phân quyền chi tiết"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-3)] transition-colors"
              >
                <Shield size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onKick?.(member.userId)}
                aria-label={`Xóa ${name} khỏi lớp`}
                title="Xóa khỏi lớp"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-colors"
              >
                <UserMinus size={15} aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmRejectOpen}
        onClose={() => setConfirmRejectOpen(false)}
        onConfirm={handleReject}
        tone="danger"
        title="Từ chối yêu cầu?"
        description={`Từ chối yêu cầu tham gia lớp của ${name}?`}
        confirmLabel="Từ chối"
      />
    </>
  );
};
