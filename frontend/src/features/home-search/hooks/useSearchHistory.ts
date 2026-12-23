import { useCallback, useEffect, useState } from "react";
import { searchDocumentAPI } from "@features/home-search/api";
import type { SearchHistoryItem } from "@features/home-search/types";

export function useSearchHistory() {
  const [recentSearches, setRecentSearches] = useState<SearchHistoryItem[]>([]);

  useEffect(() => {
    let active = true;
    searchDocumentAPI.getRecentSearches().then((history) => {
      if (active) setRecentSearches(history);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleDeleteHistory = useCallback(async (historyId: number) => {
    try {
      await searchDocumentAPI.deleteSearchHistory(historyId);
      setRecentSearches((prev) => prev.filter((item) => item.id !== historyId));
    } catch (error) {
      console.error("Lỗi xóa lịch sử:", error);
    }
  }, []);

  const handleClearHistory = useCallback(async () => {
    try {
      await searchDocumentAPI.clearSearchHistory();
      setRecentSearches([]);
    } catch (error) {
      console.error("Lỗi xóa toàn bộ lịch sử:", error);
    }
  }, []);

  return { recentSearches, handleDeleteHistory, handleClearHistory };
}
