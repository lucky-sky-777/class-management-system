import { apiClient } from "@services/api-client";
import type { ResponseDTO } from "@shared/types";
import type { DocumentResponseDto } from "@features/home-search/types";
import type { FileItem } from "@/features/document/types";

interface BookmarkItem {
  document_id: number;
  creator_user_id: number;
  created_at: string;
}

const extractExtension = (dto: DocumentResponseDto): string => {
  const source = dto.file_name || dto.title || "";
  const match = source.match(/\.([0-9a-z]+)(?:[?#]|$)/i);
  return match ? match[1].toLowerCase() : "pdf";
};

export const favoriteAPI = {
  getFavoriteDocuments: async (signal?: AbortSignal): Promise<FileItem[]> => {
    const res = await apiClient.get<ResponseDTO<BookmarkItem[]>>(
      "/document-bookmarks/users/current",
      { signal },
    );

    const bookmarks = res.data || [];
    if (bookmarks.length === 0) return [];

    const docResponses = await Promise.all(
      bookmarks.map((b) =>
        apiClient.get<ResponseDTO<DocumentResponseDto>>(
          `/documents/${b.document_id}`,
          { signal },
        ),
      ),
    );

    return docResponses
      .map((r) => r.data)
      .filter((doc): doc is DocumentResponseDto => Boolean(doc))
      .map((doc) => ({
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
};