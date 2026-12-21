import { apiClient } from "@services/api-client";
import type { ResponseDTO } from "@shared/types";
import type {
    FollowerItemDto,
    FollowingItemDto,
    FriendItemDto,
    FriendSuggestionDto,
    FriendSummaryDto,
    FriendshipStatusResponseDto,
    FriendshipStatusType,
    MutualFriendsDto,
    PageResponse,
    UserSearchItemDto,
} from "../types";

export interface PageQueryParams {
    page?: number;
    size?: number;
    query?: string;
}

export const friendAPI = {
    follow: async (targetUserId: number): Promise<ResponseDTO<FriendshipStatusResponseDto>> => {
        return apiClient.post<ResponseDTO<FriendshipStatusResponseDto>>(
            `/followings/${targetUserId}`,
            {}
        );
    },

    unfollow: async (targetUserId: number): Promise<ResponseDTO<void>> => {
        return apiClient.delete<ResponseDTO<void>>(`/followings/${targetUserId}`);
    },

    unfriend: async (targetUserId: number): Promise<ResponseDTO<void>> => {
        return apiClient.delete<ResponseDTO<void>>(`/friends/${targetUserId}`);
    },

    removeFollower: async (followerUserId: number): Promise<ResponseDTO<void>> => {
        return apiClient.delete<ResponseDTO<void>>(`/followers/${followerUserId}`);
    },

    getMyFriends: async (params?: PageQueryParams, signal?: AbortSignal): Promise<ResponseDTO<PageResponse<FriendItemDto>>> => {
        return apiClient.get<ResponseDTO<PageResponse<FriendItemDto>>>("/friends", {
            params: {
                page: params?.page ?? 0,
                size: params?.size ?? 20,
                ...(params?.query ? { query: params.query } : {}),
            },
            signal,
        });
    },

    getUserFriends: async (
        userId: number,
        params?: PageQueryParams
    ): Promise<ResponseDTO<PageResponse<FriendItemDto>>> => {
        return apiClient.get<ResponseDTO<PageResponse<FriendItemDto>>>(`/friends/users/${userId}`, {
            params: {
                page: params?.page ?? 0,
                size: params?.size ?? 20,
                ...(params?.query ? { query: params.query } : {}),
            },
        });
    },

    getMyFollowers: async (params?: PageQueryParams, signal?: AbortSignal): Promise<ResponseDTO<PageResponse<FollowerItemDto>>> => {
        return apiClient.get<ResponseDTO<PageResponse<FollowerItemDto>>>("/followers", {
            params: {
                page: params?.page ?? 0,
                size: params?.size ?? 20,
            },
            signal,
        });
    },

    getUserFollowers: async (
        userId: number,
        params?: PageQueryParams
    ): Promise<ResponseDTO<PageResponse<FollowerItemDto>>> => {
        return apiClient.get<ResponseDTO<PageResponse<FollowerItemDto>>>(`/followers/users/${userId}`, {
            params: {
                page: params?.page ?? 0,
                size: params?.size ?? 20,
            },
        });
    },

    getMyFollowings: async (params?: PageQueryParams, signal?: AbortSignal): Promise<ResponseDTO<PageResponse<FollowingItemDto>>> => {
        return apiClient.get<ResponseDTO<PageResponse<FollowingItemDto>>>("/followings", {
            params: {
                page: params?.page ?? 0,
                size: params?.size ?? 20,
            },
            signal,
        });
    },

    getUserFollowings: async (
        userId: number,
        params?: PageQueryParams
    ): Promise<ResponseDTO<PageResponse<FollowingItemDto>>> => {
        return apiClient.get<ResponseDTO<PageResponse<FollowingItemDto>>>(`/followings/users/${userId}`, {
            params: {
                page: params?.page ?? 0,
                size: params?.size ?? 20,
            },
        });
    },

    getStatus: async (targetUserId: number): Promise<ResponseDTO<FriendshipStatusResponseDto>> => {
        return apiClient.get<ResponseDTO<FriendshipStatusResponseDto>>(`/friends/status/${targetUserId}`);
    },

    getBatchStatus: async (
        userIds: number[]
    ): Promise<ResponseDTO<Record<number, FriendshipStatusType>>> => {
        return apiClient.post<ResponseDTO<Record<number, FriendshipStatusType>>>(
            "/friends/status/batch",
            { user_ids: userIds }
        );
    },

    getMySummary: async (signal?: AbortSignal): Promise<ResponseDTO<FriendSummaryDto>> => {
        return apiClient.get<ResponseDTO<FriendSummaryDto>>("/friends/summary", { signal });
    },

    getUserSummary: async (userId: number): Promise<ResponseDTO<FriendSummaryDto>> => {
        return apiClient.get<ResponseDTO<FriendSummaryDto>>(`/friends/summary/users/${userId}`);
    },

    getMutualFriends: async (targetUserId: number): Promise<ResponseDTO<MutualFriendsDto>> => {
        return apiClient.get<ResponseDTO<MutualFriendsDto>>(`/friends/mutual/${targetUserId}`);
    },

    getSuggestions: async (params?: {
        classId?: number;
        limit?: number;
    }): Promise<ResponseDTO<FriendSuggestionDto[]>> => {
        return apiClient.get<ResponseDTO<FriendSuggestionDto[]>>("/friends/suggestions", {
            params: {
                limit: params?.limit ?? 20,
                ...(params?.classId ? { classId: params.classId } : {}),
            },
        });
    },

    searchUsers: async (params: {
        q: string;
        page?: number;
        size?: number;
    }, signal?: AbortSignal): Promise<ResponseDTO<PageResponse<UserSearchItemDto>>> => {
        return apiClient.get<ResponseDTO<PageResponse<UserSearchItemDto>>>("/users/search", {
            params: {
                q: params.q,
                page: params.page ?? 0,
                size: params.size ?? 20,
            },
            signal,
        });
    },
};
