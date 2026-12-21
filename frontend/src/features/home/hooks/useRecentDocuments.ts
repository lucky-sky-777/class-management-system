import { useQuery } from "@tanstack/react-query";
import { homeAPI } from "@features/home/api";
import { getExtension } from "@features/document/api";
import type { RecentGroupDocument } from "@features/home/types";
import { queryKeys } from "@services/query/queryKeys";

export const useRecentDocuments = (limit = 12, classId?: string | number) => {
  const query = useQuery({
    queryKey: queryKeys.documents.recent(classId, limit),
    staleTime: 60 * 1000,
    queryFn: async ({ signal }): Promise<RecentGroupDocument[]> => {
      const res = await homeAPI.getRecentDocuments(limit, classId, signal);
      return (res.data || []).map((doc) => ({
        id: doc.id,
        title: doc.title || doc.file_name || "Tài liệu chưa đặt tên",
        authorName: doc.creator_display_name || "Thành viên",
        createdAt: doc.created_at || "",
        groupName: "",
        fileExtension: getExtension(doc.file_name || doc.title),
      }));
    },
  });

  return {
    documents: query.data ?? [],
    isLoading: query.isLoading,
    refreshDocuments: query.refetch,
  };
};
