export const FriendshipStatus = {
    SELF: "SELF",
    FRIEND: "FRIEND",
    FOLLOWING: "FOLLOWING",
    FOLLOWER: "FOLLOWER",
    NONE: "NONE",
} as const;

export type FriendshipStatusType = (typeof FriendshipStatus)[keyof typeof FriendshipStatus];

export interface SocialUserDto {
    id: number;
    provider?: string;
    username: string;
    display_name?: string | null;
    avatar_url?: string | null;
    phone?: string | null;
    email?: string | null;
    school?: string | null;
    major?: string | null;
    joined_at?: string | null;
}

export interface FriendshipStatusResponseDto {
    target_user_id: number;
    status: FriendshipStatusType;
}

export interface FriendItemDto {
    id: number;
    friend: SocialUserDto;
    relationship_status?: FriendshipStatusType;
    mutual_friend_count?: number;
    friended_at?: string;
}

export interface FollowerItemDto {
    id: number;
    requester: SocialUserDto;
    relationship_status?: FriendshipStatusType;
    mutual_friend_count?: number;
    received_at?: string;
}

export interface FollowingItemDto {
    id: number;
    target_user: SocialUserDto;
    relationship_status?: FriendshipStatusType;
    mutual_friend_count?: number;
    sent_at?: string;
}

export interface FriendSummaryDto {
    friend_count: number;
    follower_count: number;
    following_count: number;
}

export interface MutualFriendsDto {
    mutual_count: number;
    mutual_friends: SocialUserDto[];
}

export interface FriendSuggestionDto {
    user: SocialUserDto;
    relationship_status: FriendshipStatusType;
    score: number;
    match_percent: number;
    mutual_friend_count: number;
    shared_class_count: number;
    primary_reason: string;
    reasons: string[];
}

export interface UserSearchItemDto {
    user: SocialUserDto;
    relationship_status: FriendshipStatusType;
    mutual_friend_count: number;
}

export interface PageResponse<T> {
    content: T[];
    totalElements?: number;
    totalPages?: number;
    number?: number;
    size?: number;
    page?: {
        size: number;
        number: number;
        totalElements: number;
        totalPages: number;
    };
}

export function extractPageMeta<T>(pageData: PageResponse<T> | undefined | null) {
    const totalElements =
        pageData?.page?.totalElements ?? pageData?.totalElements ?? pageData?.content?.length ?? 0;
    const totalPages = pageData?.page?.totalPages ?? pageData?.totalPages ?? 1;
    const pageNumber = pageData?.page?.number ?? pageData?.number ?? 0;
    const pageSize = pageData?.page?.size ?? pageData?.size ?? 20;

    return { totalElements, totalPages, pageNumber, pageSize };
}
