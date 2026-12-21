import { apiClient } from "@services/api-client";
import type { ResponseDTO } from "@shared/types";
import type { DocumentResponseDto } from "@features/document/types";
import type { FileItem } from "@/features/document/types";
import { getExtension } from "@features/document/api";

export const favoriteAPI = {
  /**
   * Fetches all bookmarked documents for the current user in a single read-only query.
   * Replaces the previous N+1 pattern (GET ids + N * GET /documents/:id) that also recorded spurious views.
   */
  getFavoriteDocuments: async (signal?: AbortSignal): Promise<FileItem[]> => {
    const res = await apiClient.get<ResponseDTO<DocumentResponseDto[]>>(
      "/document-bookmarks/users/current/documents",
      { signal },
    );

    const docs = res.data || [];
    return docs.map((doc) => ({
      id: doc.id,
      name: doc.title || doc.file_name || "Tài liệu chưa đặt tên",
      size: "",
      uploader: doc.creator_display_name || "Thành viên hệ thống",
      uploaderId: doc.creator_user_id,
      uploaderAvatar: doc.creator_avatar_url,
      uploadDate: doc.created_at || "",
      fileExtension: getExtension(doc.file_name || doc.title),
      views: doc.view_count ?? 0,
      downloads: doc.download_count ?? 0,
      likes: doc.bookmark_count ?? 0,
      description: doc.description || "",
      tags: [],
      isLiked: true,
    }));
  },
};
