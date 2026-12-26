import { useState, useEffect, useCallback } from "react";
import { favoriteAPI } from "../api";
import type { FileItem } from "@/features/document/types";
import {
  STALE_TIMES,
  fetchWithCache,
  invalidateQueryCache,
  isAbortError,
  queryKeys,
} from "@/lib/queryCache";

export const useFavorites = () => {
  const [favorites, setFavorites] = useState<FileItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFavorites = useCallback(
    async (options?: { forceRefresh?: boolean; signal?: AbortSignal }) => {
      const { forceRefresh = false, signal } = options ?? {};
      setIsLoading(true);
      setError(null);
      try {
        const data = await fetchWithCache(
          queryKeys.favorites(),
          (s) => favoriteAPI.getFavoriteDocuments(s),
          { staleTimeMs: STALE_TIMES.FAVORITES, forceRefresh, signal },
        );
        if (!signal?.aborted) {
          setFavorites(data);
        }
      } catch (err) {
        if (!isAbortError(err) && !signal?.aborted) {
          console.error("Lỗi lấy danh sách yêu thích:", err);
          setError("Không thể tải danh sách tài liệu yêu thích.");
        }
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void fetchFavorites({ signal: controller.signal });
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [fetchFavorites]);

  const refresh = useCallback(async () => {
    invalidateQueryCache(queryKeys.favorites());
    await fetchFavorites({ forceRefresh: true });
  }, [fetchFavorites]);

  return { favorites, isLoading, error, refresh };
};
