import { useState, useCallback } from "react";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { friendAPI } from "../api";
import { FriendshipStatus, type FriendshipStatusType } from "../types";

export const useFriendAction = () => {
    const [loadingIds, setLoadingIds] = useState<Record<number, boolean>>({});
    const showToast = useToastStore((state) => state.showToast);

    const setBusy = (userId: number, busy: boolean) => {
        setLoadingIds((prev) => ({ ...prev, [userId]: busy }));
    };

    const followUser = useCallback(
        async (targetUserId: number, currentStatus?: FriendshipStatusType): Promise<FriendshipStatusType | null> => {
            if (loadingIds[targetUserId]) return null;
            setBusy(targetUserId, true);
            try {
                const res = await friendAPI.follow(targetUserId);
                const newStatus = res.data?.status ?? (
                    currentStatus === FriendshipStatus.FOLLOWER
                        ? FriendshipStatus.FRIEND
                        : FriendshipStatus.FOLLOWING
                );
                if (newStatus === FriendshipStatus.FRIEND) {
                    showToast("Đã theo dõi lại — hai bạn đã trở thành bạn bè!", ToastType.SUCCESS);
                } else {
                    showToast("Đã theo dõi người dùng.", ToastType.SUCCESS);
                }
                return newStatus;
            } catch {
                showToast("Không thể theo dõi người dùng lúc này.", ToastType.ERROR);
                return null;
            } finally {
                setBusy(targetUserId, false);
            }
        },
        [loadingIds, showToast]
    );

    const unfollowUser = useCallback(
        async (targetUserId: number): Promise<FriendshipStatusType | null> => {
            if (loadingIds[targetUserId]) return null;
            setBusy(targetUserId, true);
            try {
                await friendAPI.unfollow(targetUserId);
                showToast("Đã bỏ theo dõi.", ToastType.INFO);
                return FriendshipStatus.NONE;
            } catch {
                showToast("Không thể bỏ theo dõi.", ToastType.ERROR);
                return null;
            } finally {
                setBusy(targetUserId, false);
            }
        },
        [loadingIds, showToast]
    );

    const unfriendUser = useCallback(
        async (targetUserId: number): Promise<FriendshipStatusType | null> => {
            if (loadingIds[targetUserId]) return null;
            setBusy(targetUserId, true);
            try {
                await friendAPI.unfriend(targetUserId);
                showToast("Đã hủy kết bạn.", ToastType.INFO);
                return FriendshipStatus.FOLLOWER;
            } catch {
                showToast("Không thể hủy kết bạn.", ToastType.ERROR);
                return null;
            } finally {
                setBusy(targetUserId, false);
            }
        },
        [loadingIds, showToast]
    );

    const removeFollowerUser = useCallback(
        async (followerUserId: number): Promise<boolean> => {
            if (loadingIds[followerUserId]) return false;
            setBusy(followerUserId, true);
            try {
                await friendAPI.removeFollower(followerUserId);
                showToast("Đã gỡ người theo dõi.", ToastType.INFO);
                return true;
            } catch {
                showToast("Không thể gỡ người theo dõi.", ToastType.ERROR);
                return false;
            } finally {
                setBusy(followerUserId, false);
            }
        },
        [loadingIds, showToast]
    );

    return {
        loadingIds,
        followUser,
        unfollowUser,
        unfriendUser,
        removeFollowerUser,
    };
};
