import { useState, useEffect, useCallback } from "react";
import { homeAPI } from "@features/home/api";
import type { ClassItems } from "@features/home/types";
import {
  STALE_TIMES,
  fetchWithCache,
  invalidateQueryCache,
  isAbortError,
  queryKeys,
  setQueryCacheData,
} from "@/lib/queryCache";

export const useSuggestedClasses = (limit: number = 10) => {
  const [suggestedClasses, setSuggestedClasses] = useState<ClassItems[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchSuggested = useCallback(
    async (options?: { forceRefresh?: boolean; signal?: AbortSignal }) => {
      const { forceRefresh = false, signal } = options ?? {};
      try {
        setIsLoading(true);
        const res = await fetchWithCache(
          queryKeys.suggestedClasses(limit),
          (s) => homeAPI.getSuggestedClasses(limit, s),
          { staleTimeMs: STALE_TIMES.SUGGESTED_CLASSES, forceRefresh, signal },
        );

        if (!signal?.aborted && res.success) {
          setSuggestedClasses(res.data || []);
        }
      } catch (err) {
        if (!isAbortError(err)) {
          console.error("Lỗi lấy danh sách gợi ý lớp học:", err);
        }
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [limit],
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void fetchSuggested({ signal: controller.signal });
    }, 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fetchSuggested]);

  const removeSuggestedClass = useCallback(
    (classId: number) => {
      setSuggestedClasses((prev) => {
        const next = prev.filter((item) => item.id !== classId);
        setQueryCacheData(queryKeys.suggestedClasses(limit), {
          success: true,
          data: next,
        });
        return next;
      });
    },
    [limit],
  );

  const refreshSuggested = useCallback(async () => {
    invalidateQueryCache(queryKeys.suggestedClasses(limit));
    await fetchSuggested({ forceRefresh: true });
  }, [fetchSuggested, limit]);

  return {
    suggestedClasses,
    isLoading,
    refreshSuggested,
    removeSuggestedClass,
  };
};
