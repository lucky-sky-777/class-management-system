import React, { useState } from "react";
import { Icons } from "@shared/components/icons";
import { Button, ConfirmModal } from "@shared/components/ui";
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
      <Button
        variant="primary"
        size={size === "sm" ? "xs" : "sm"}
        onClick={handleDirectFollow}
        isLoading={isBusy}
        leftIcon={<Icons.UserPlus size={14} />}
        className={className}
      >
        Theo dõi
      </Button>
    );
  }

  if (status === FriendshipStatus.FOLLOWER) {
    return (
      <Button
        variant="outline"
        size={size === "sm" ? "xs" : "sm"}
        onClick={handleDirectFollow}
        isLoading={isBusy}
        leftIcon={<Icons.UserPlus size={14} />}
        className={className}
      >
        Theo dõi lại
      </Button>
    );
  }

  const isFriend = status === FriendshipStatus.FRIEND;

  return (
    <>
      <Button
        variant="outline"
        size={size === "sm" ? "xs" : "sm"}
        onClick={(e) => {
          e.stopPropagation();
          setConfirmOpen(true);
        }}
        isLoading={isBusy}
        title={isFriend ? "Nhấn để hủy kết bạn" : "Nhấn để bỏ theo dõi"}
        leftIcon={
          isFriend ? <Icons.Users size={14} /> : <Icons.Check size={14} />
        }
        className={className}
      >
        {isFriend ? "Bạn bè" : "Đang theo dõi"}
      </Button>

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
              <strong className="font-semibold text-ink">
                {targetName || "người dùng này"}
              </strong>{" "}
              không?
            </>
          ) : (
            <>
              Bạn có chắc chắn muốn bỏ theo dõi{" "}
              <strong className="font-semibold text-ink">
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
