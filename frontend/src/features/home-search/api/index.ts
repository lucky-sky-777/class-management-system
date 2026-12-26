import { apiClient } from "@services/api-client";
import type { ResponseDTO } from "@shared/types";
import type { SearchHistoryItem } from "@features/home-search/types";
import type {
  SearchDocument,
  DocumentResponseDto,
  SearchParams,
  RecentViewedDocument,
  RecentViewedDocumentResponseDto,
} from "@features/home-search/types";

// Helper trích xuất đuôi file (pdf, docx, pptx...)
// Helper trích xuất đuôi file (pdf, docx, pptx...)
const extractExtension = (dto: DocumentResponseDto): string => {
  const source = dto.file_name || dto.title || "";
  const match = source.match(/\.([0-9a-z]+)(?:[?#]|$)/i);
  return match ? match[1].toLowerCase() : "pdf";
};

export const searchDocumentAPI = {
  getRecentSearches: async (): Promise<SearchHistoryItem[]> => {
    try {
      const res =
        await apiClient.get<ResponseDTO<SearchHistoryItem[]>>(
          "/search/history",
        );
      return res.data || [];
    } catch (error) {
      console.error("Lỗi khi lấy lịch sử tìm kiếm:", error);
      return [];
    }
  },

  deleteSearchHistory: async (historyId: number): Promise<void> => {
    await apiClient.delete(`/search/history/${historyId}`);
  },

  clearSearchHistory: async (): Promise<void> => {
    await apiClient.delete("/search/history");
  },

  getRecentViewedDocuments: async (
    limit = 6,
    signal?: AbortSignal,
  ): Promise<RecentViewedDocument[]> => {
    const res = await apiClient.get<
      ResponseDTO<RecentViewedDocumentResponseDto[]>
    >("/document-views/users/current/recent", {
      params: { limit },
      signal,
    });

    const docs = res.data || [];

    return docs.map((doc) => ({
      id: doc.id,
      title: doc.title || doc.file_name || "Tài liệu chưa đặt tên",
      fileExtension:
        (doc.file_extension || "").replace(/^\./, "").toLowerCase() ||
        extractExtension(doc),
      author: doc.creator_display_name || "Thành viên hệ thống",
      authorId: doc.creator_user_id,
      classId: doc.class_id,
      className: doc.class_name,
      uploadDate: doc.created_at || "",
      viewedAt: doc.viewed_at || "",
      status: doc.status,
      embeddingStatus: doc.embedding_status,
    }));
  },

  getRecommendedDocs: async (signal?: AbortSignal): Promise<SearchDocument[]> => {
    try {
      const res =
        await apiClient.get<ResponseDTO<DocumentResponseDto[]>>(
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
    } catch (error) {
      console.error("Lỗi khi lấy danh sách tài liệu gợi ý:", error);
      return [];
    }
  },

  searchDocuments: async (
    term: string,
    options?: Omit<SearchParams, "q">,
    signal?: AbortSignal,
  ): Promise<SearchDocument[]> => {
    const res = await apiClient.get<ResponseDTO<DocumentResponseDto[]>>(
      "/search",
      {
        signal,
        params: {
          q: term.trim(),
          ...options,
        },
      },
    );

    const docs = res.data || [];

    return docs.map((doc) => ({
      id: doc.id,
      title: doc.title || doc.file_name || "Tài liệu chưa đặt tên",
      category: "Kết quả tìm kiếm",
      author: doc.creator_display_name || "Thành viên hệ thống",
      date: doc.created_at || "Mới cập nhật",
      downloads: doc.download_count ?? 0,
      fileExtension: extractExtension(doc),
      chunkText: doc.chunk_text,
    }));
  },
};
