import { useState, useEffect, useCallback, useRef } from "react";
import { searchDocumentAPI } from "@features/home-search/api";
import type { SearchDocument, SearchHistoryItem } from "@features/home-search/types";
import { fetchQuery, invalidateQueries } from "@services/query-cache";

export const useDocumentSearch = () => {
  const [recentSearches, setRecentSearches] = useState<SearchHistoryItem[]>([]);
  const [recommendedDocs, setRecommendedDocs] = useState<SearchDocument[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  const [isSearching, setIsSearching] = useState(false);
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchDocument[]>([]);
  const searchAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let active = true;
    const fetchInitialData = async () => {
      try {
        const [searches, docs] = await Promise.all([
          fetchQuery("search:history", () => searchDocumentAPI.getRecentSearches(), {
            staleTime: 30_000,
          }),
          fetchQuery("recommendations", () => searchDocumentAPI.getRecommendedDocs(), {
            staleTime: 60_000,
          }),
        ]);
        if (active) {
          setRecentSearches(searches);
          setRecommendedDocs(docs);
        }
      } catch (error) {
        console.error("Lỗi lấy dữ liệu ban đầu:", error);
      } finally {
        if (active) setIsInitialLoading(false);
      }
    };
    fetchInitialData();
    return () => {
      active = false;
      searchAbortRef.current?.abort();
    };
  }, []);

  const handleSearch = useCallback(async (term: string) => {
    searchAbortRef.current?.abort();
    const trimmedTerm = term.trim();
    if (!trimmedTerm) {
      setIsSearching(false);
      setSearchQuery("");
      setSearchResults([]);
      setIsSearchLoading(false);
      return;
    }

    const controller = new AbortController();
    searchAbortRef.current = controller;

    setSearchQuery(trimmedTerm);
    setIsSearching(true);
    setIsSearchLoading(true);

    try {
      const results = await searchDocumentAPI.searchDocuments(
        trimmedTerm,
        undefined,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      setSearchResults(results);
      setIsSearchLoading(false);

      // Refresh history asynchronously without blocking search results display
      invalidateQueries("search:history");
      searchDocumentAPI
        .getRecentSearches()
        .then((latestHistory) => {
          if (!controller.signal.aborted) {
            setRecentSearches(latestHistory);
          }
        })
        .catch(() => {});
    } catch (error) {
      if (controller.signal.aborted) return;
      console.error("Lỗi tìm kiếm:", error);
      setIsSearchLoading(false);
    }
  }, []);

  const handleDeleteHistory = useCallback(async (historyId: number) => {
    try {
      await searchDocumentAPI.deleteSearchHistory(historyId);
      setRecentSearches((prev) => prev.filter((item) => item.id !== historyId));
      invalidateQueries("search:history");
    } catch (error) {
      console.error("Lỗi xóa lịch sử:", error);
    }
  }, []);

  const handleClearHistory = useCallback(async () => {
    try {
      await searchDocumentAPI.clearSearchHistory();
      setRecentSearches([]);
      invalidateQueries("search:history");
    } catch (error) {
      console.error("Lỗi xóa toàn bộ lịch sử:", error);
    }
  }, []);

  return {
    recentSearches,
    recommendedDocs,
    isInitialLoading,
    isSearching,
    isSearchLoading,
    searchQuery,
    searchResults,
    handleSearch,
    handleDeleteHistory,
    handleClearHistory,
  };
};
