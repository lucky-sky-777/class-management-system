import { useState, useEffect, useCallback } from "react";
import { profileAPI } from "../api";
import type { ProfileDocument, UserProfile } from "../types";
import type { FriendshipStatusType } from "@features/friend";
import { fetchQuery, invalidateQueries } from "@services/query-cache";

export const useProfile = (targetUserId?: number) => {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [documents, setDocuments] = useState<ProfileDocument[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = useCallback(async (force = false) => {
        if (!targetUserId || Number.isNaN(targetUserId)) {
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const [profileData, docsData] = await Promise.all([
                fetchQuery(`profile:${targetUserId}`, () => profileAPI.getProfile(targetUserId), {
                    staleTime: 30_000,
                    force,
                }),
                fetchQuery(`profile-docs:${targetUserId}`, () => profileAPI.getUserDocuments(targetUserId), {
                    staleTime: 30_000,
                    force,
                }),
            ]);
            setProfile(profileData);
            setDocuments(docsData);
        } catch (err) {
            console.error("Lỗi tải profile:", err);
            setError("Không thể tải hồ sơ người dùng.");
        } finally {
            setIsLoading(false);
        }
    }, [targetUserId]);

    useEffect(() => {
        fetchData(false);
    }, [fetchData]);

    const refreshProfile = useCallback(async () => {
        if (targetUserId) {
            invalidateQueries([`profile:${targetUserId}`, `profile-docs:${targetUserId}`]);
        }
        await fetchData(true);
    }, [targetUserId, fetchData]);

    const updateRelationshipStatusLocal = useCallback((newStatus: FriendshipStatusType) => {
        setProfile((prev) => {
            if (!prev) return prev;
            const wasFriend = prev.relationshipStatus === "FRIEND";
            const isNowFriend = newStatus === "FRIEND";
            const wasFollowing = wasFriend || prev.relationshipStatus === "FOLLOWING";
            const isNowFollowing = isNowFriend || newStatus === "FOLLOWING";

            const friendDelta = isNowFriend === wasFriend ? 0 : isNowFriend ? 1 : -1;
            const followerDelta = isNowFollowing === wasFollowing ? 0 : isNowFollowing ? 1 : -1;

            return {
                ...prev,
                relationshipStatus: newStatus,
                stats: {
                    ...prev.stats,
                    friends: Math.max(0, prev.stats.friends + friendDelta),
                    followers: Math.max(0, prev.stats.followers + followerDelta),
                },
            };
        });
    }, []);

    return {
        profile,
        documents,
        isLoading,
        error,
        refreshProfile,
        updateRelationshipStatusLocal,
    };
};
