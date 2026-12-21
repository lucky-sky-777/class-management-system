import { useState, useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { searchDocumentAPI } from "@features/home-search/api";
import { queryKeys } from "@services/query/queryKeys";
import type { SearchDocument, SearchHistoryItem } from "@features/home-search/types";

export const useDocumentSearch = () => {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const trimmedQuery = searchQuery.trim();
  const isSearching = trimmedQuery.length > 0;

  const historyQuery = useQuery({
    queryKey: queryKeys.search.history(),
    staleTime: 2 * 60 * 1000,
    queryFn: ({ signal }): Promise<SearchHistoryItem[]> =>
      searchDocumentAPI.getRecentSearches(signal),
  });

  const recommendedQuery = useQuery({
    queryKey: queryKeys.recommendations.all,
    staleTime: 5 * 60 * 1000,
    queryFn: ({ signal }): Promise<SearchDocument[]> =>
      searchDocumentAPI.getRecommendedDocs(signal),
  });

  const searchResultsQuery = useQuery({
    queryKey: queryKeys.search.results(trimmedQuery),
    enabled: isSearching,
    staleTime: 30 * 1000,
    queryFn: async ({ signal }): Promise<SearchDocument[]> => {
      const results = await searchDocumentAPI.searchDocuments(
        trimmedQuery,
        undefined,
        signal,
      );
      // Invalidate history in the background without blocking search results render.
      void queryClient.invalidateQueries({ queryKey: queryKeys.search.history() });
      return results;
    },
  });

  const deleteHistoryMutation = useMutation({
    mutationFn: (historyId: number) =>
      searchDocumentAPI.deleteSearchHistory(historyId),
    onMutate: async (historyId) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.search.history() });
      const prev = queryClient.getQueryData<SearchHistoryItem[]>(
        queryKeys.search.history(),
      );
      queryClient.setQueryData<SearchHistoryItem[]>(
        queryKeys.search.history(),
        (items) => items?.filter((item) => item.id !== historyId) ?? [],
      );
      return { prev };
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(queryKeys.search.history(), ctx.prev);
      }
    },
  });

  const clearHistoryMutation = useMutation({
    mutationFn: () => searchDocumentAPI.clearSearchHistory(),
    onSuccess: () => {
      queryClient.setQueryData<SearchHistoryItem[]>(
        queryKeys.search.history(),
        [],
      );
    },
  });

  const handleSearch = useCallback((term: string) => {
    setSearchQuery(term.trim());
  }, []);

  const handleDeleteHistory = useCallback(
    (historyId: number) => deleteHistoryMutation.mutateAsync(historyId),
    [deleteHistoryMutation],
  );

  const handleClearHistory = useCallback(
    () => clearHistoryMutation.mutateAsync(),
    [clearHistoryMutation],
  );

  return {
    recentSearches: historyQuery.data ?? [],
    recommendedDocs: recommendedQuery.data ?? [],
    isInitialLoading: recommendedQuery.isLoading,
    isSearching,
    isSearchLoading: isSearching && searchResultsQuery.isLoading,
    searchQuery: trimmedQuery,
    searchResults: searchResultsQuery.data ?? [],
    handleSearch,
    handleDeleteHistory,
    handleClearHistory,
  };
};
