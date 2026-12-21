import { useState, useEffect, useCallback } from "react";
import { friendAPI } from "../api";
import { fetchQuery, invalidateQueries } from "@services/query-cache";
import {
    extractPageMeta,
    FriendshipStatus,
    type FollowerItemDto,
    type FollowingItemDto,
    type FriendItemDto,
    type FriendSummaryDto,
    type FriendshipStatusType,
    type UserSearchItemDto,
} from "../types";

export type FriendTabType = "suggestions" | "friends" | "followers" | "followings" | "search";

export const useFriendsDashboard = () => {
    const [activeTab, setActiveTab] = useState<FriendTabType>("suggestions");
    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedQuery, setDebouncedQuery] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedQuery(searchQuery.trim());
        }, 350);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const [summary, setSummary] = useState<FriendSummaryDto>({
        friend_count: 0,
        follower_count: 0,
        following_count: 0,
    });

    const [friends, setFriends] = useState<FriendItemDto[]>([]);
    const [friendsTotal, setFriendsTotal] = useState(0);

    const [followers, setFollowers] = useState<FollowerItemDto[]>([]);
    const [followersTotal, setFollowersTotal] = useState(0);

    const [followings, setFollowings] = useState<FollowingItemDto[]>([]);
    const [followingsTotal, setFollowingsTotal] = useState(0);

    const [searchResults, setSearchResults] = useState<UserSearchItemDto[]>([]);
    const [searchTotal, setSearchTotal] = useState(0);

    const [isTabLoading, setIsTabLoading] = useState(false);

    const refreshSummary = useCallback(async (force = false) => {
        try {
            const res = await fetchQuery("friends:summary", () => friendAPI.getMySummary(), {
                staleTime: 20_000,
                force,
            });
            if (res.data) {
                setSummary(res.data);
            }
        } catch (err) {
            console.error("Lỗi tải thống kê bạn bè:", err);
        }
    }, []);

    const fetchFriends = useCallback(async (query?: string) => {
        setIsTabLoading(true);
        try {
            const res = await friendAPI.getMyFriends({ page: 0, size: 30, query });
            setFriends(res.data?.content || []);
            setFriendsTotal(extractPageMeta(res.data).totalElements);
        } catch (err) {
            console.error("Lỗi tải danh sách bạn bè:", err);
        } finally {
            setIsTabLoading(false);
        }
    }, []);

    const fetchFollowers = useCallback(async () => {
        setIsTabLoading(true);
        try {
            const res = await friendAPI.getMyFollowers({ page: 0, size: 30 });
            setFollowers(res.data?.content || []);
            setFollowersTotal(extractPageMeta(res.data).totalElements);
        } catch (err) {
            console.error("Lỗi tải người theo dõi:", err);
        } finally {
            setIsTabLoading(false);
        }
    }, []);

    const fetchFollowings = useCallback(async () => {
        setIsTabLoading(true);
        try {
            const res = await friendAPI.getMyFollowings({ page: 0, size: 30 });
            setFollowings(res.data?.content || []);
            setFollowingsTotal(extractPageMeta(res.data).totalElements);
        } catch (err) {
            console.error("Lỗi tải đang theo dõi:", err);
        } finally {
            setIsTabLoading(false);
        }
    }, []);

    const fetchGlobalSearch = useCallback(async (q: string) => {
        if (!q) {
            setSearchResults([]);
            setSearchTotal(0);
            return;
        }
        setIsTabLoading(true);
        try {
            const res = await friendAPI.searchUsers({ q, page: 0, size: 30 });
            setSearchResults(res.data?.content || []);
            setSearchTotal(extractPageMeta(res.data).totalElements);
        } catch (err) {
            console.error("Lỗi tìm kiếm người dùng:", err);
        } finally {
            setIsTabLoading(false);
        }
    }, []);

    useEffect(() => {
        refreshSummary();
    }, [refreshSummary]);

    useEffect(() => {
        if (activeTab === "friends") {
            fetchFriends(debouncedQuery || undefined);
        } else if (activeTab === "followers") {
            fetchFollowers();
        } else if (activeTab === "followings") {
            fetchFollowings();
        } else if (activeTab === "search") {
            fetchGlobalSearch(debouncedQuery);
        }
    }, [activeTab, debouncedQuery, fetchFriends, fetchFollowers, fetchFollowings, fetchGlobalSearch]);

    const handleSearchInputChange = useCallback(
        (value: string) => {
            setSearchQuery(value);
            if (value.trim() && activeTab !== "friends" && activeTab !== "search") {
                setActiveTab("search");
            }
        },
        [activeTab]
    );

    const syncAfterRelationChange = useCallback(
        (targetUserId: number, newStatus: FriendshipStatusType) => {
            invalidateQueries("friends:summary");
            refreshSummary(true);

            setFriends((prev) =>
                newStatus === FriendshipStatus.FRIEND
                    ? prev
                    : prev.filter((item) => item.friend.id !== targetUserId)
            );
            setFollowers((prev) =>
                prev.map((item) =>
                    item.requester.id === targetUserId
                        ? { ...item, relationship_status: newStatus }
                        : item
                )
            );
            setFollowings((prev) =>
                newStatus === FriendshipStatus.NONE || newStatus === FriendshipStatus.FOLLOWER
                    ? prev.filter((item) => item.target_user.id !== targetUserId)
                    : prev.map((item) =>
                          item.target_user.id === targetUserId
                              ? { ...item, relationship_status: newStatus }
                              : item
                      )
            );
            setSearchResults((prev) =>
                prev.map((item) =>
                    item.user.id === targetUserId
                        ? { ...item, relationship_status: newStatus }
                        : item
                )
            );
        },
        [refreshSummary]
    );

    const removeFollowerFromList = useCallback(
        (followerUserId: number) => {
            setFollowers((prev) => prev.filter((item) => item.requester.id !== followerUserId));
            setFollowersTotal((prev) => Math.max(0, prev - 1));
            invalidateQueries("friends:summary");
            refreshSummary(true);
        },
        [refreshSummary]
    );

    return {
        activeTab,
        setActiveTab,
        searchQuery,
        handleSearchInputChange,
        summary,
        friends,
        friendsTotal,
        followers,
        followersTotal,
        followings,
        followingsTotal,
        searchResults,
        searchTotal,
        isTabLoading,
        refreshSummary,
        syncAfterRelationChange,
        removeFollowerFromList,
    };
};
