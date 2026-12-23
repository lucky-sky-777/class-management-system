import { useState, useEffect } from "react";
import { searchDocumentAPI } from "@features/home-search/api";
import type { SearchDocument } from "@features/home-search/types";

export const useDocumentSearch = (query: string) => {
  const [documents, setDocuments] = useState<SearchDocument[]>([]);
  const [isDocsLoading, setIsDocsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!active) return;
      try {
        const docs = query
          ? await searchDocumentAPI.searchDocuments(query)
          : await searchDocumentAPI.getRecommendedDocs();
        if (active) setDocuments(docs);
      } catch (error) {
        console.error("Failed to load documents", error);
      } finally {
        if (active) setIsDocsLoading(false);
      }
    };
    queueMicrotask(load);
    return () => {
      active = false;
    };
  }, [query]);

  return { documents, isDocsLoading };
};
