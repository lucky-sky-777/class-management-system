export const FriendshipStatus = {
  SELF: "SELF",
  FRIEND: "FRIEND",
  FOLLOWING: "FOLLOWING",
  FOLLOWER: "FOLLOWER",
  NONE: "NONE",
} as const;

export type FriendshipStatusType =
  (typeof FriendshipStatus)[keyof typeof FriendshipStatus];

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
  page: number;
  size: number;
  total_elements: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export function extractPageMeta<T>(pageData: PageResponse<T> | undefined | null) {
  return {
    totalElements: pageData?.total_elements ?? pageData?.content?.length ?? 0,
    totalPages: pageData?.total_pages ?? 1,
    pageNumber: pageData?.page ?? 0,
    pageSize: pageData?.size ?? 20,
  };
}
