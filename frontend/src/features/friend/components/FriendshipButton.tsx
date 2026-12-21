import React, { useState } from "react";
import { Loader2, Sparkles, UserCheck, UserMinus, UserPlus, Users } from "lucide-react";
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
    const sizeClasses =
        size === "sm"
            ? "px-2.5 py-1.5 text-xs rounded-[var(--r-md)] gap-1.5"
            : "px-4 py-2 text-xs sm:text-sm rounded-[var(--r-md)] gap-2";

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
            <button
                type="button"
                onClick={handleClick}
                disabled={isBusy}
                className={`inline-flex items-center justify-center font-semibold bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] transition-[transform,background-color,border-color,color,opacity,box-shadow] active:scale-95 disabled:opacity-60 ${sizeClasses} ${className}`}
            >
                {isBusy ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />}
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
                className={`inline-flex items-center justify-center font-semibold bg-[var(--primary-fill)] text-[var(--primary-text)] border border-[var(--primary-border)] hover:bg-[var(--primary)] hover:text-white transition-[transform,background-color,border-color,color,opacity,box-shadow] active:scale-95 disabled:opacity-60 ${sizeClasses} ${className}`}
            >
                {isBusy ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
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
                className={`inline-flex items-center justify-center font-semibold border transition-[transform,background-color,border-color,color,opacity,box-shadow] active:scale-95 disabled:opacity-60 ${
                    isHovered
                        ? "bg-[var(--red-fill)] text-[var(--red-text)] border-[var(--red-border)]"
                        : "bg-[var(--bg-surface-2)] text-[var(--ink-2)] border-[var(--rule-md)]"
                } ${sizeClasses} ${className}`}
            >
                {isBusy ? (
                    <Loader2 size={14} className="animate-spin" />
                ) : isHovered ? (
                    <UserMinus size={14} />
                ) : (
                    <UserCheck size={14} />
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
            className={`inline-flex items-center justify-center font-semibold border transition-[transform,background-color,border-color,color,opacity,box-shadow] active:scale-95 disabled:opacity-60 ${
                isHovered
                    ? "bg-[var(--red-fill)] text-[var(--red-text)] border-[var(--red-border)]"
                    : "bg-[var(--green-fill)] text-[var(--green-text)] border-[var(--green-border)]"
            } ${sizeClasses} ${className}`}
        >
            {isBusy ? (
                <Loader2 size={14} className="animate-spin" />
            ) : isHovered ? (
                <UserMinus size={14} />
            ) : (
                <Users size={14} />
            )}
            <span>{isHovered ? "Hủy kết bạn" : "Bạn bè"}</span>
        </button>
    );
};
