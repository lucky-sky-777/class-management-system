import React, { useState } from "react";
import { Loader2, Sparkles, UserCheck, UserPlus, Users } from "lucide-react";
import { ConfirmModal } from "@shared/components/ui";
import { useFriendAction } from "../hooks/useFriendAction";
import { FriendshipStatus, type FriendshipStatusType } from "../types";

interface FriendshipButtonProps {
  targetUserId: number;
  status: FriendshipStatusType;
  targetName?: string;
  onStatusChange?: (newStatus: FriendshipStatusType) => void;
  size?: "sm" | "md";
  className?: string;
}

export const FriendshipButton: React.FC<FriendshipButtonProps> = ({
  targetUserId,
  status,
  targetName,
  onStatusChange,
  size = "md",
  className = "",
}) => {
  const { loadingIds, followUser, unfollowUser, unfriendUser } = useFriendAction();
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (status === FriendshipStatus.SELF) {
    return null;
  }

  const isBusy = Boolean(loadingIds[targetUserId]);
  const sizeClasses =
    size === "sm"
      ? "h-8 px-3 text-xs rounded-[var(--r-md)] gap-1.5"
      : "h-9 px-4 text-sm rounded-[var(--r-md)] gap-2";

  const baseClasses = [
    "inline-flex items-center justify-center font-semibold whitespace-nowrap shrink-0",
    "transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-out)]",
    "active:scale-[0.97] disabled:opacity-55 disabled:cursor-not-allowed",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
    sizeClasses,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const handleDirectFollow = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isBusy) return;
    const nextStatus = await followUser(targetUserId, status);
    if (nextStatus) onStatusChange?.(nextStatus);
  };

  const handleConfirmRemove = async () => {
    if (isBusy) return;
    const nextStatus =
      status === FriendshipStatus.FRIEND
        ? await unfriendUser(targetUserId)
        : await unfollowUser(targetUserId);
    setConfirmOpen(false);
    if (nextStatus) onStatusChange?.(nextStatus);
  };

  if (status === FriendshipStatus.NONE) {
    return (
      <button
        type="button"
        onClick={handleDirectFollow}
        disabled={isBusy}
        className={`${baseClasses} bg-[var(--primary-solid)] text-white hover:bg-[var(--primary-solid-hover)] border border-[var(--primary-solid)]`}
      >
        {isBusy ? (
          <Loader2 size={14} className="animate-spin" aria-hidden="true" />
        ) : (
          <UserPlus size={14} aria-hidden="true" />
        )}
        <span>Theo dõi</span>
      </button>
    );
  }

  if (status === FriendshipStatus.FOLLOWER) {
    return (
      <button
        type="button"
        onClick={handleDirectFollow}
        disabled={isBusy}
        className={`${baseClasses} bg-[var(--primary-fill)] text-[var(--primary-text)] border border-[var(--primary-border)] hover:bg-[var(--primary-solid)] hover:text-white hover:border-[var(--primary-solid)]`}
      >
        {isBusy ? (
          <Loader2 size={14} className="animate-spin" aria-hidden="true" />
        ) : (
          <Sparkles size={14} aria-hidden="true" />
        )}
        <span>Theo dõi lại</span>
      </button>
    );
  }

  const isFriend = status === FriendshipStatus.FRIEND;

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setConfirmOpen(true);
        }}
        disabled={isBusy}
        title={isFriend ? "Nhấn để hủy kết bạn" : "Nhấn để bỏ theo dõi"}
        className={
          isFriend
            ? `${baseClasses} bg-[var(--green-fill)] text-[var(--green-text)] border border-[var(--green-border)] hover:border-[var(--red-border)] hover:bg-[var(--red-fill)] hover:text-[var(--red-text)]`
            : `${baseClasses} bg-[var(--bg-surface-2)] text-[var(--ink-2)] border border-[var(--rule-md)] hover:border-[var(--red-border)] hover:bg-[var(--red-fill)] hover:text-[var(--red-text)]`
        }
      >
        {isBusy ? (
          <Loader2 size={14} className="animate-spin" aria-hidden="true" />
        ) : isFriend ? (
          <Users size={14} aria-hidden="true" />
        ) : (
          <UserCheck size={14} aria-hidden="true" />
        )}
        <span>{isFriend ? "Bạn bè" : "Đang theo dõi"}</span>
      </button>

      <ConfirmModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmRemove}
        isLoading={isBusy}
        variant="danger"
        title={isFriend ? "Hủy kết bạn?" : "Bỏ theo dõi?"}
        description={
          isFriend ? (
            <>
              Bạn có chắc chắn muốn hủy kết bạn với{" "}
              <strong className="text-[var(--ink-1)]">
                {targetName || "người dùng này"}
              </strong>{" "}
              không?
            </>
          ) : (
            <>
              Bạn có chắc chắn muốn bỏ theo dõi{" "}
              <strong className="text-[var(--ink-1)]">
                {targetName || "người dùng này"}
              </strong>{" "}
              không?
            </>
          )
        }
        confirmText={isFriend ? "Hủy kết bạn" : "Bỏ theo dõi"}
      />
    </>
  );
};
