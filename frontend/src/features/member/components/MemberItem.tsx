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
import { formatDate } from "@shared/utils/format";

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
  const [confirmRejectOpen, setConfirmRejectOpen] = useState(false);

  const name = member.displayName || member.user_display_name || "Thành viên";
  const avatarSrc = member.user_avatar_url || member.avatar_url || "";
  const joinedDate = formatDate(member.joinedAt || member.joined_at);

  const handleApprove = async () => {
    if (!member.requestId) return;
    try {
      await memberAPI.approveRequest(classId!, member.requestId);
      showToast(`Đã duyệt ${name} vào nhóm.`, ToastType.SUCCESS);
      onRefresh?.(true);
    } catch {
      showToast("Không thể duyệt yêu cầu.", ToastType.ERROR);
    }
  };

  const handleReject = async () => {
    if (!member.requestId) return;
    setConfirmRejectOpen(false);
    try {
      await memberAPI.rejectRequest(classId!, member.requestId);
      showToast("Đã từ chối yêu cầu.", ToastType.INFO);
      onRefresh?.(true);
    } catch {
      showToast("Không thể từ chối yêu cầu.", ToastType.ERROR);
    }
  };

  const canManage =
    (myRole === "OWNER" || myRole === "CLASS_ADMIN") && member.role !== "OWNER";

  return (
    <>
      <div className="group px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[var(--bg-surface-2)]/60 transition-colors">
        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
          <Avatar
            src={avatarSrc}
            name={name}
            size="md"
            onClick={() =>
              member.userId ? navigate(`/profile/${member.userId}`) : undefined
            }
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() =>
                  member.userId
                    ? navigate(`/profile/${member.userId}`)
                    : undefined
                }
                className="text-left text-[14px] font-semibold text-[var(--ink-1)] hover:text-[var(--accent-text)] transition-colors truncate"
              >
                {name}
              </button>
              {member.role !== "CLASS_MEMBER" && !isPending ? (
                <Badge tone={member.role === "OWNER" ? "accent" : "neutral"}>
                  {member.role === "OWNER" ? "Chủ nhóm" : "Quản trị viên"}
                </Badge>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 mt-1">
              <span className="text-[12px] text-[var(--ink-3)] tabular-nums">
                {isPending ? "Gửi yêu cầu" : "Tham gia"} {joinedDate}
              </span>
              {Array.isArray(member.permissions) && member.permissions.length > 0 ? (
                <>
                  <span className="text-[var(--ink-4)]" aria-hidden="true">·</span>
                  {member.permissions.map((perm) => (
                    <Badge key={perm} tone="neutral">
                      {PERMISSION_LABELS[perm] || perm}
                    </Badge>
                  ))}
                </>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 pl-0">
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
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleApprove}
                className="btn-ui btn-ui-primary btn-ui-sm"
                aria-label={`Duyệt ${name}`}
              >
                <Check size={14} strokeWidth={2} aria-hidden="true" />
                <span>Duyệt</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmRejectOpen(true)}
                className="btn-ui btn-ui-secondary btn-ui-sm"
                aria-label={`Từ chối ${name}`}
              >
                <X size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>Từ chối</span>
              </button>
            </div>
          ) : canManage ? (
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => onManagePermissions?.(member)}
                aria-label={`Phân quyền cho ${name}`}
                title="Phân quyền"
                className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
              >
                <Shield size={15} strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => onKick?.(member.userId)}
                aria-label={`Xóa ${name} khỏi nhóm`}
                title="Xóa khỏi nhóm"
                className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-colors"
              >
                <UserMinus size={15} strokeWidth={1.75} />
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmRejectOpen}
        title="Từ chối yêu cầu tham gia?"
        description={`Yêu cầu vào nhóm của ${name} sẽ bị từ chối.`}
        confirmLabel="Từ chối"
        tone="warning"
        onConfirm={handleReject}
        onClose={() => setConfirmRejectOpen(false)}
      />
    </>
  );
};
