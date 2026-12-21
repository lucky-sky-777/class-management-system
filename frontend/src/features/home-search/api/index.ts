import { apiClient } from "@services/api-client";
import type { ResponseDTO } from "@shared/types";
import type {
  SearchHistoryItem,
  SearchDocument,
  DocumentResponseDto,
  SearchParams,
} from "@features/home-search/types";

const extractExtension = (dto: DocumentResponseDto): string => {
  const source = dto.file_name || dto.title || "";
  const match = source.match(/\.([0-9a-z]+)(?:[?#]|$)/i);
  return match ? match[1].toLowerCase() : "pdf";
};

export const searchDocumentAPI = {
  getRecentSearches: async (
    signal?: AbortSignal,
  ): Promise<SearchHistoryItem[]> => {
    const res = await apiClient.get<ResponseDTO<SearchHistoryItem[]>>(
      "/search/history",
      { signal },
    );
    return res.data || [];
  },

  deleteSearchHistory: async (historyId: number): Promise<void> => {
    await apiClient.delete(`/search/history/${historyId}`);
  },

  clearSearchHistory: async (): Promise<void> => {
    await apiClient.delete("/search/history");
  },

  getRecommendedDocs: async (
    signal?: AbortSignal,
  ): Promise<SearchDocument[]> => {
    const res = await apiClient.get<ResponseDTO<DocumentResponseDto[]>>(
      "/recommendations",
      { signal },
    );

    const docs = res.data || [];
    return docs.map((doc) => ({
      id: doc.id,
      title: doc.title || doc.file_name || "Tài liệu chưa đặt tên",
      category: "Tài liệu gợi ý",
      author: doc.creator_display_name || "Thành viên hệ thống",
      authorId: doc.creator_user_id,
      date: doc.created_at || "Mới cập nhật",
      downloads: doc.download_count ?? 0,
      fileExtension: extractExtension(doc),
    }));
  },

  searchDocuments: async (
    term: string,
    options?: Omit<SearchParams, "q">,
    signal?: AbortSignal,
  ): Promise<SearchDocument[]> => {
    const res = await apiClient.get<ResponseDTO<DocumentResponseDto[]>>(
      "/search",
      {
        params: {
          q: term.trim(),
          ...options,
        },
        signal,
      },
    );

    const docs = res.data || [];
    return docs.map((doc) => ({
      id: doc.id,
      title: doc.title || doc.file_name || "Tài liệu chưa đặt tên",
      category: "Kết quả tìm kiếm",
      author: doc.creator_display_name || "Thành viên hệ thống",
      authorId: doc.creator_user_id,
      date: doc.created_at || "Mới cập nhật",
      downloads: doc.download_count ?? 0,
      fileExtension: extractExtension(doc),
      chunkText: doc.chunk_text,
    }));
  },
};
