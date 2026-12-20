import React, { useState } from "react";
import { Button, Icons } from "@/components/lg";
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

  const isBusy = !!loadingIds[targetUserId];
  const btnSize = size === "sm" ? "xs" : "ui";

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isBusy) return;

    let nextStatus: FriendshipStatusType | null = null;
    if (status === FriendshipStatus.NONE || status === FriendshipStatus.FOLLOWER) {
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
      <Button
        type="button"
        variant="accent"
        size={btnSize}
        onClick={handleClick}
        disabled={isBusy}
        className={className}
      >
        <Icons.UserPlus size={14} />
        <span>{isBusy ? "..." : "Theo dõi"}</span>
      </Button>
    );
  }

  if (status === FriendshipStatus.FOLLOWER) {
    return (
      <Button
        type="button"
        variant="accent"
        size={btnSize}
        onClick={handleClick}
        disabled={isBusy}
        className={className}
      >
        <Icons.UserPlus size={14} />
        <span>{isBusy ? "..." : "Theo dõi lại"}</span>
      </Button>
    );
  }

  if (status === FriendshipStatus.FOLLOWING) {
    return (
      <Button
        type="button"
        variant={isHovered ? "destructive" : "secondary"}
        size={btnSize}
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        disabled={isBusy}
        className={className}
      >
        {isHovered ? <Icons.UserMinus size={14} /> : <Icons.Check size={14} />}
        <span>{isHovered ? "Bỏ theo dõi" : "Đang theo dõi"}</span>
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant={isHovered ? "destructive" : "secondary"}
      size={btnSize}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      disabled={isBusy}
      className={className}
    >
      {isHovered ? <Icons.UserMinus size={14} /> : <Icons.Users size={14} />}
      <span>{isHovered ? "Hủy kết bạn" : "Bạn bè"}</span>
    </Button>
  );
};
