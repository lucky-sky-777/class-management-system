import { useCallback, useEffect, useRef, useState } from "react";
import { searchDocumentAPI } from "@features/home-search/api";
import type { RecentViewedDocument } from "@features/home-search/types";
import {
  STALE_TIMES,
  fetchWithCache,
  invalidateQueryCache,
  isAbortError,
  queryKeys,
} from "@/lib/queryCache";

export function useRecentViewedDocuments(limit = 6) {
  const [documents, setDocuments] = useState<RecentViewedDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasDocumentsRef = useRef(false);

  const fetchRecent = useCallback(
    async (options?: {
      forceRefresh?: boolean;
      silent?: boolean;
      signal?: AbortSignal;
    }) => {
      const { forceRefresh = false, silent = false, signal } = options ?? {};
      if (!silent) setIsLoading(true);
      setError(null);
      try {
        const data = await fetchWithCache(
          queryKeys.recentViewedDocuments(limit),
          (s) => searchDocumentAPI.getRecentViewedDocuments(limit, s),
          {
            staleTimeMs: STALE_TIMES.RECENT_VIEWED_DOCUMENTS,
            forceRefresh,
            signal,
          },
        );
        if (!signal?.aborted) {
          hasDocumentsRef.current = data.length > 0;
          setDocuments(data);
        }
      } catch (err) {
        if (!isAbortError(err) && !signal?.aborted) {
          console.error("Lỗi khi lấy tài liệu đã xem gần đây:", err);
          if (!silent) {
            setError("Không thể tải tài liệu đã xem gần đây.");
          }
        }
      } finally {
        if (!silent && !signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [limit],
  );

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      await fetchRecent({ signal: controller.signal });
    };

    void load();

    return () => {
      controller.abort();
    };
  }, [fetchRecent]);

  const refresh = useCallback(async () => {
    invalidateQueryCache(queryKeys.recentViewedDocumentsPrefix());
    await fetchRecent({ forceRefresh: true, silent: hasDocumentsRef.current });
  }, [fetchRecent]);

  return { documents, isLoading, error, refresh };
}
