import { useState } from "react";
import { CircleX, Check, X, Shield } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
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
      <div className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 px-4 hover:bg-[var(--bg-surface-2)]/60 transition-[background-color] duration-140">
        <div className="flex items-center gap-3 min-w-0 flex-1">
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
              className="text-left text-sm font-semibold text-[var(--ink-1)] hover:text-[var(--primary)] transition-[color] duration-140 truncate block max-w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-[var(--r-xs)]"
            >
              {name}
            </button>

            <div className="flex flex-wrap items-center gap-1.5">
              {joinedDate && (
                <span className="text-xs text-[var(--ink-3)] tabular-nums">
                  {isPending ? "Yêu cầu:" : "Tham gia:"} {joinedDate}
                </span>
              )}

              {member.role !== "CLASS_MEMBER" && !isPending && (
                <Badge variant={member.role === "OWNER" ? "danger" : "primary"}>
                  {member.role === "OWNER" ? "Chủ lớp" : "Quản trị viên"}
                </Badge>
              )}

              {Array.isArray(member.permissions) &&
                member.permissions.map((perm) => (
                  <Badge key={perm} variant="info">
                    {PERMISSION_LABELS[perm] || perm.replace("MANAGE_", "")}
                  </Badge>
                ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 shrink-0 pl-13 sm:pl-0">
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
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={isBusy}
                onClick={handleApprove}
                aria-label={`Duyệt ${name}`}
                title="Duyệt vào lớp"
                className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-md)] bg-[var(--green-fill)] border border-[var(--green-border)] text-[var(--green-text)] hover:brightness-95 transition-[filter,transform] duration-140 active:scale-[0.95] disabled:opacity-50"
              >
                <Check size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setIsRejectOpen(true)}
                aria-label={`Từ chối ${name}`}
                title="Từ chối yêu cầu"
                className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-md)] bg-[var(--red-fill)] border border-[var(--red-border)] text-[var(--red-text)] hover:brightness-95 transition-[filter,transform] duration-140 active:scale-[0.95] disabled:opacity-50"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          ) : canManage ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onManagePermissions?.(member)}
                aria-label={`Phân quyền cho ${name}`}
                title="Phân quyền chi tiết"
                className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-md)] text-[var(--ink-3)] hover:text-[var(--primary)] hover:bg-[var(--primary-fill)] transition-[background-color,color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <Shield size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onKick?.(member.userId)}
                aria-label={`Xóa ${name} khỏi lớp`}
                title="Mời ra khỏi lớp"
                className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-md)] text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-[background-color,color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <CircleX size={16} aria-hidden="true" />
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
            <strong className="text-[var(--ink-1)]">{name}</strong> không?
          </>
        }
        confirmText="Từ chối"
      />
    </>
  );
};
