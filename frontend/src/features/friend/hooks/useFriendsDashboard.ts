import { useState, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useDebounce } from "@shared/hooks/useDebounce";
import { queryKeys } from "@services/query/queryKeys";
import { friendAPI } from "../api";
import { extractPageMeta } from "../types";

export type FriendTabType =
  | "suggestions"
  | "friends"
  | "followers"
  | "followings"
  | "search";

export const useFriendsDashboard = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<FriendTabType>("suggestions");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebounce(searchQuery.trim(), 350);

  const summaryQuery = useQuery({
    queryKey: queryKeys.friends.summary(),
    staleTime: 60 * 1000,
    queryFn: async ({ signal }) => {
      const res = await friendAPI.getMySummary(signal);
      return res.data;
    },
  });

  const friendsQuery = useQuery({
    queryKey: queryKeys.friends.list(debouncedQuery),
    enabled: activeTab === "friends",
    staleTime: 60 * 1000,
    queryFn: ({ signal }) =>
      friendAPI.getMyFriends(
        { page: 0, size: 30, query: debouncedQuery || undefined },
        signal,
      ),
  });

  const followersQuery = useQuery({
    queryKey: queryKeys.friends.followers(),
    enabled: activeTab === "followers",
    staleTime: 60 * 1000,
    queryFn: ({ signal }) =>
      friendAPI.getMyFollowers({ page: 0, size: 30 }, signal),
  });

  const followingsQuery = useQuery({
    queryKey: queryKeys.friends.followings(),
    enabled: activeTab === "followings",
    staleTime: 60 * 1000,
    queryFn: ({ signal }) =>
      friendAPI.getMyFollowings({ page: 0, size: 30 }, signal),
  });

  const searchUsersQuery = useQuery({
    queryKey: queryKeys.friends.userSearch(debouncedQuery),
    enabled: activeTab === "search" && debouncedQuery.length > 0,
    staleTime: 30 * 1000,
    queryFn: ({ signal }) =>
      friendAPI.searchUsers({ q: debouncedQuery, page: 0, size: 30 }, signal),
  });

  const handleSearchInputChange = useCallback(
    (value: string) => {
      setSearchQuery(value);
      if (value.trim() && activeTab !== "friends" && activeTab !== "search") {
        setActiveTab("search");
      }
    },
    [activeTab],
  );

  const refreshSummary = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.friends.summary() });
  }, [queryClient]);

  const syncAfterRelationChange = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.friends.all });
  }, [queryClient]);

  const removeFollowerFromList = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.friends.all });
  }, [queryClient]);

  const isTabLoading =
    (activeTab === "friends" && friendsQuery.isLoading) ||
    (activeTab === "followers" && followersQuery.isLoading) ||
    (activeTab === "followings" && followingsQuery.isLoading) ||
    (activeTab === "search" && debouncedQuery.length > 0 && searchUsersQuery.isLoading);

  return {
    activeTab,
    setActiveTab,
    searchQuery,
    handleSearchInputChange,
    summary: summaryQuery.data ?? {
      friend_count: 0,
      follower_count: 0,
      following_count: 0,
    },
    friends: friendsQuery.data?.data?.content ?? [],
    friendsTotal: extractPageMeta(friendsQuery.data?.data).totalElements,
    followers: followersQuery.data?.data?.content ?? [],
    followersTotal: extractPageMeta(followersQuery.data?.data).totalElements,
    followings: followingsQuery.data?.data?.content ?? [],
    followingsTotal: extractPageMeta(followingsQuery.data?.data).totalElements,
    searchResults: searchUsersQuery.data?.data?.content ?? [],
    searchTotal: extractPageMeta(searchUsersQuery.data?.data).totalElements,
    isTabLoading,
    refreshSummary,
    syncAfterRelationChange,
    removeFollowerFromList,
  };
};
