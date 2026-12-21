import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { profileAPI } from "../api";
import type { ProfileDocument, UserProfile } from "../types";
import type { FriendshipStatusType } from "@features/friend";
import { queryKeys } from "@services/query/queryKeys";

export const useProfile = (targetUserId?: number) => {
  const queryClient = useQueryClient();
  const validId = Boolean(targetUserId && !Number.isNaN(targetUserId));

  const profileQuery = useQuery({
    queryKey: queryKeys.profile.detail(targetUserId ?? 0),
    enabled: validId,
    staleTime: 60 * 1000,
    queryFn: ({ signal }): Promise<UserProfile> =>
      profileAPI.getProfile(targetUserId!, signal),
  });

  const docsQuery = useQuery({
    queryKey: queryKeys.profile.documents(targetUserId ?? 0),
    enabled: validId,
    staleTime: 60 * 1000,
    queryFn: ({ signal }): Promise<ProfileDocument[]> =>
      profileAPI.getUserDocuments(targetUserId!, signal),
  });

  const refreshProfile = useCallback(async () => {
    if (!validId || !targetUserId) return;
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.detail(targetUserId),
      }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.documents(targetUserId),
      }),
    ]);
  }, [queryClient, targetUserId, validId]);

  const updateRelationshipStatusLocal = useCallback(
    (newStatus: FriendshipStatusType) => {
      if (!targetUserId) return;
      queryClient.setQueryData<UserProfile>(
        queryKeys.profile.detail(targetUserId),
        (prev) => {
          if (!prev) return prev;
          const wasFriend = prev.relationshipStatus === "FRIEND";
          const isNowFriend = newStatus === "FRIEND";
          const wasFollowing =
            wasFriend || prev.relationshipStatus === "FOLLOWING";
          const isNowFollowing = isNowFriend || newStatus === "FOLLOWING";

          const friendDelta = isNowFriend === wasFriend ? 0 : isNowFriend ? 1 : -1;
          const followerDelta =
            isNowFollowing === wasFollowing ? 0 : isNowFollowing ? 1 : -1;

          return {
            ...prev,
            relationshipStatus: newStatus,
            stats: {
              ...prev.stats,
              friends: Math.max(0, prev.stats.friends + friendDelta),
              followers: Math.max(0, prev.stats.followers + followerDelta),
            },
          };
        },
      );
      void queryClient.invalidateQueries({ queryKey: queryKeys.friends.summary() });
    },
    [queryClient, targetUserId],
  );

  return {
    profile: profileQuery.data ?? null,
    documents: docsQuery.data ?? [],
    isLoading: validId && (profileQuery.isLoading || docsQuery.isLoading),
    error: profileQuery.error ? "Không thể tải hồ sơ người dùng." : null,
    refreshProfile,
    updateRelationshipStatusLocal,
  };
};
