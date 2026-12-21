import type { FriendshipStatusType } from "@features/friend";
import type { Topic } from "@features/interest/types";

export type TopicItem = Topic;

export interface UserProfile {
    id: number;
    username: string;
    name: string;
    title: string;
    avatarUrl: string;
    phone?: string | null;
    email?: string | null;
    school?: string | null;
    major?: string | null;
    joinedAt?: string | null;
    relationshipStatus: FriendshipStatusType;
    stats: {
        friends: number;
        followers: number;
        followings: number;
        mutualFriends: number;
        documents: number;
        downloads: number;
        groups: number;
    };
    topics: TopicItem[];
}

export interface ProfileDocument {
    id: number;
    name: string;
    description?: string | null;
    extension: string;
    downloads: number;
    views: number;
    likes: number;
    createdAt?: string | null;
}

export interface UpdateProfilePayload {
    display_name?: string;
    phone?: string;
    school?: string;
    major?: string;
    avatar_url?: string;
}
