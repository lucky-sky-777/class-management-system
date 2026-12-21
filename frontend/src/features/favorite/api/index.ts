import { apiClient } from "@services/api-client";
import type { ResponseDTO } from "@shared/types";
import type { DocumentResponseDto } from "@features/home-search/types";
import type { FileItem } from "@/features/document/types";
import { fetchQuery } from "@services/query-cache";

const extractExtension = (dto: DocumentResponseDto): string => {
  const source = dto.file_name || dto.title || "";
  const match = source.match(/\.([0-9a-z]+)(?:[?#]|$)/i);
  return match ? match[1].toLowerCase() : "pdf";
};

export const favoriteAPI = {
  /**
   * Fetches all visible bookmarked documents for the current user in ONE request
   * (eliminates the previous 1 + N browser HTTP waterfall).
   */
  getFavoriteDocuments: async (force = false): Promise<FileItem[]> => {
    return fetchQuery(
      "favorites:current",
      async () => {
        const res = await apiClient.get<ResponseDTO<DocumentResponseDto[]>>(
          "/document-bookmarks/users/current/documents",
        );

        const docs = res.data || [];
        return docs.map((doc) => ({
          id: doc.id,
          name: doc.title || doc.file_name || "Tài liệu chưa đặt tên",
          size: "",
          uploader: doc.creator_display_name || "Thành viên hệ thống",
          uploadDate: doc.created_at || "",
          fileExtension: extractExtension(doc),
          downloads: doc.download_count ?? 0,
          likes: doc.bookmark_count ?? 0,
          tags: [],
          isLiked: true,
        }));
      },
      { staleTime: 30_000, force },
    );
  },
};
