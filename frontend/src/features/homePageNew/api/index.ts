import { apiClient } from "@services/api-client";
import type { ResponseDTO } from "@shared/types";
import type {
  SearchDocument,
  DocumentResponseDto,
  SearchParams
} from "@features/homePageNew/types";

// Helper trích xuất đuôi file (pdf, docx, pptx...)
// Helper trích xuất đuôi file (pdf, docx, pptx...)
const extractExtension = (dto: DocumentResponseDto): string => {
  const source = dto.file_name || dto.title || "";
  const match = source.match(/\.([0-9a-z]+)(?:[?#]|$)/i);
  return match ? match[1].toLowerCase() : "pdf";
};

export const searchDocumentAPI = {
  getRecentSearches: async (): Promise<string[]> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return ["Thuật toán K-mean", "Mô hình RAG", "Tài liệu NCKH sinh viên"];
  },

  getRecommendedDocs: async (): Promise<SearchDocument[]> => {
    try {
      const res =
        await apiClient.get<ResponseDTO<DocumentResponseDto[]>>(
          "/recommendations",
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
  ): Promise<SearchDocument[]> => {
    const res = await apiClient.get<ResponseDTO<DocumentResponseDto[]>>(
      "/search",
      {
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
    }));
  },
};
