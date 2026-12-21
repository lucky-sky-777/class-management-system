import React, { useState } from "react";
import { Loader2, UserCheck, UserMinus, UserPlus, Users } from "lucide-react";
import { useFriendAction } from "../hooks/useFriendAction";
import { FriendshipStatus, type FriendshipStatusType } from "../types";

interface FriendshipButtonProps {
  targetUserId: number;
  status: FriendshipStatusType;
  onStatusChange?: (newStatus: FriendshipStatusType) => void;
  size?: "sm" | "md";
  className?: string;
}

export const FriendshipButton: React.FC<FriendshipButtonProps> = ({
  targetUserId,
  status,
  onStatusChange,
  size = "md",
  className = "",
}) => {
  const { loadingIds, followUser, unfollowUser, unfriendUser } = useFriendAction();
  const [isHovered, setIsHovered] = useState(false);

  if (status === FriendshipStatus.SELF) {
    return null;
  }

  const isBusy = Boolean(loadingIds[targetUserId]);
  const sizeClass = size === "sm" ? "btn-ui-sm" : "";

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isBusy) return;

    let nextStatus: FriendshipStatusType | null = null;
    if (
      status === FriendshipStatus.NONE ||
      status === FriendshipStatus.FOLLOWER
    ) {
      nextStatus = await followUser(targetUserId, status);
    } else if (status === FriendshipStatus.FOLLOWING) {
      nextStatus = await unfollowUser(targetUserId);
    } else if (status === FriendshipStatus.FRIEND) {
      nextStatus = await unfriendUser(targetUserId);
    }

    if (nextStatus) {
      onStatusChange?.(nextStatus);
    }
  };

  if (status === FriendshipStatus.NONE) {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={isBusy}
        className={`btn-ui btn-ui-primary ${sizeClass} ${className}`}
      >
        {isBusy ? (
          <Loader2 size={14} className="animate-spin" />
        ) : (
          <UserPlus size={14} strokeWidth={1.75} aria-hidden="true" />
        )}
        <span>Theo dõi</span>
      </button>
    );
  }

  if (status === FriendshipStatus.FOLLOWER) {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={isBusy}
        className={`btn-ui btn-ui-secondary ${sizeClass} text-[var(--accent-text)] border-[var(--primary-border)] bg-[var(--accent-subtle)] hover:bg-[var(--accent-fill)] hover:text-white hover:border-transparent ${className}`}
      >
        {isBusy ? (
          <Loader2 size={14} className="animate-spin" />
        ) : (
          <UserPlus size={14} strokeWidth={1.75} aria-hidden="true" />
        )}
        <span>Theo dõi lại</span>
      </button>
    );
  }

  if (status === FriendshipStatus.FOLLOWING) {
    return (
      <button
        type="button"
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        disabled={isBusy}
        className={`btn-ui ${sizeClass} ${
          isHovered ? "btn-ui-danger" : "btn-ui-secondary"
        } ${className}`}
      >
        {isBusy ? (
          <Loader2 size={14} className="animate-spin" />
        ) : isHovered ? (
          <UserMinus size={14} strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <UserCheck size={14} strokeWidth={1.75} aria-hidden="true" />
        )}
        <span>{isHovered ? "Bỏ theo dõi" : "Đang theo dõi"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      disabled={isBusy}
      className={`btn-ui ${sizeClass} ${
        isHovered
          ? "btn-ui-danger"
          : "bg-[var(--green-fill)] text-[var(--green-text)] border border-[var(--green-border)]"
      } ${className}`}
    >
      {isBusy ? (
        <Loader2 size={14} className="animate-spin" />
      ) : isHovered ? (
        <UserMinus size={14} strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <Users size={14} strokeWidth={1.75} aria-hidden="true" />
      )}
      <span>{isHovered ? "Hủy kết bạn" : "Bạn bè"}</span>
    </button>
  );
};
