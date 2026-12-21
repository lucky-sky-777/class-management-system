import { useQuery, useQueryClient } from "@tanstack/react-query";
import { favoriteAPI } from "../api";
import { queryKeys } from "@services/query/queryKeys";
import type { FileItem } from "@/features/document/types";

export const useFavorites = () => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.bookmarks.documents(),
    staleTime: 60 * 1000,
    queryFn: ({ signal }): Promise<FileItem[]> =>
      favoriteAPI.getFavoriteDocuments(signal),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.bookmarks.all });

  return {
    favorites: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refresh: invalidate,
  };
};
