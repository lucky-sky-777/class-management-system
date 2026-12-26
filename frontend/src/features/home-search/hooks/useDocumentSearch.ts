import { useState, useEffect } from "react";
import { searchDocumentAPI } from "@features/home-search/api";
import type { SearchDocument } from "@features/home-search/types";
import {
  STALE_TIMES,
  fetchWithCache,
  isAbortError,
  queryKeys,
} from "@/lib/queryCache";

export const useDocumentSearch = (query: string) => {
  const [documents, setDocuments] = useState<SearchDocument[]>([]);
  const [isDocsLoading, setIsDocsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const load = async () => {
      setIsDocsLoading(true);
      try {
        const trimmed = query.trim();
        const docs = trimmed
          ? await fetchWithCache(
              queryKeys.documentsSearch(trimmed),
              (signal) => searchDocumentAPI.searchDocuments(trimmed, undefined, signal),
              { staleTimeMs: STALE_TIMES.DOCUMENTS_SEARCH, signal: controller.signal },
            )
          : await fetchWithCache(
              queryKeys.documentsRecommended(),
              (signal) => searchDocumentAPI.getRecommendedDocs(signal),
              { staleTimeMs: STALE_TIMES.DOCUMENTS_RECOMMENDED, signal: controller.signal },
            );
        if (active && !controller.signal.aborted) {
          setDocuments(docs);
        }
      } catch (error) {
        if (!isAbortError(error)) {
          console.error("Failed to load documents", error);
        }
      } finally {
        if (active && !controller.signal.aborted) {
          setIsDocsLoading(false);
        }
      }
    };

    void load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [query]);

  return { documents, isDocsLoading };
};
