import { apiClient } from "@services/api-client";
import { fetchQuery, invalidateQueries } from "@services/query-cache";
import type { ResponseDTO } from "@shared/types";
import type { FriendshipStatusType } from "@features/friend";
import type {
  ProfileDocument,
  TopicItem,
  UpdateProfilePayload,
  UserProfile,
} from "../types";

interface BackendUserProfileDto {
  user: {
    id: number;
    username: string;
    display_name?: string | null;
    avatar_url?: string | null;
    phone?: string | null;
    email?: string | null;
    school?: string | null;
    major?: string | null;
    joined_at?: string | null;
  };
  relationship_status: FriendshipStatusType;
  stats: {
    friend_count: number;
    follower_count: number;
    following_count: number;
    mutual_friend_count: number;
    document_count: number;
    download_count: number;
    class_count: number;
  };
  topics?: TopicItem[];
}

interface BackendDocumentDto {
  id: number;
  title?: string | null;
  description?: string | null;
  file_name?: string | null;
  view_count?: number;
  download_count?: number;
  bookmark_count?: number;
  created_at?: string | null;
}

const extractExt = (
  title?: string | null,
  fileName?: string | null,
): string => {
  const source = fileName || title || "";
  const match = source.match(/\.([0-9a-z]+)(?:[?#]|$)/i);
  return match ? match[1].toLowerCase() : "pdf";
};

export const profileAPI = {
  getProfile: async (userId: number): Promise<UserProfile> => {
    const res = await apiClient.get<ResponseDTO<BackendUserProfileDto>>(
      `/users/${userId}/profile`,
    );
    const data = res.data;
    const u = data.user;
    const subtitle =
      [u.major, u.school].filter(Boolean).join(" · ") || `@${u.username}`;

    return {
      id: u.id,
      username: u.username,
      name: u.display_name || u.username,
      title: subtitle,
      avatarUrl: u.avatar_url || "",
      phone: u.phone,
      email: u.email,
      school: u.school,
      major: u.major,
      joinedAt: u.joined_at,
      relationshipStatus: data.relationship_status,
      stats: {
        friends: data.stats?.friend_count ?? 0,
        followers: data.stats?.follower_count ?? 0,
        followings: data.stats?.following_count ?? 0,
        mutualFriends: data.stats?.mutual_friend_count ?? 0,
        documents: data.stats?.document_count ?? 0,
        downloads: data.stats?.download_count ?? 0,
        groups: data.stats?.class_count ?? 0,
      },
      topics: data.topics ?? [],
    };
  },

  getUserDocuments: async (userId: number): Promise<ProfileDocument[]> => {
    const res = await apiClient.get<ResponseDTO<BackendDocumentDto[]>>(
      `/users/${userId}/documents`,
    );
    const docs = res.data || [];
    return docs.map((doc) => ({
      id: doc.id,
      name: doc.title || doc.file_name || "Tài liệu không tên",
      description: doc.description,
      extension: extractExt(doc.title, doc.file_name),
      downloads: doc.download_count ?? 0,
      views: doc.view_count ?? 0,
      likes: doc.bookmark_count ?? 0,
      createdAt: doc.created_at,
    }));
  },

  updateUser: async (userId: number | string, payload: UpdateProfilePayload) => {
    const res = await apiClient.patch<ResponseDTO<BackendUserProfileDto["user"]>>(
      `/users/${userId}`,
      payload,
    );
    invalidateQueries([`profile:${userId}`, "auth:me"]);
    return res;
  },

  getAllTopics: async (): Promise<TopicItem[]> => {
    return fetchQuery(
      "topics",
      async () => {
        const res = await apiClient.get<ResponseDTO<TopicItem[]>>("/topics");
        return res.data || [];
      },
      { staleTime: 5 * 60_000 },
    );
  },

  updateUserInterests: async (userId: number, topicIds: number[]) => {
    const res = await apiClient.put(`/interests/users/${userId}`, { topicIds });
    invalidateQueries([`profile:${userId}`, "recommendations"]);
    return res;
  },
};
