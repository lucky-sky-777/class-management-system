import { useEffect, useRef, useState } from "react";
import { classDocumentsAPI } from "@/features/document/api";
import type { DocumentResponseDto, FileItem } from "@/features/document/types";

interface UseDocumentSearchStateOptions {
  classId: string | number | undefined;
  directoryId: string | number | undefined;
  mapDto: (
    dto: DocumentResponseDto,
    fallbackDirId?: string | number,
  ) => FileItem;
}

export const useDocumentSearchState = ({
  classId,
  directoryId,
  mapDto,
}: UseDocumentSearchStateOptions) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<FileItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const searchRequestRef = useRef(0);

  const handleSearch = (term: string) => {
    searchRequestRef.current += 1;
    setSearchQuery(term);
    setIsSearching(Boolean(term.trim()));
    setIsSearchLoading(Boolean(term.trim()));
    setSearchResults([]);
  };

  // The effect cleanup invalidates pending requests when the folder or query changes.
  const resetSearch = () => {
    setSearchQuery("");
    setSearchResults([]);
    setIsSearching(false);
    setIsSearchLoading(false);
  };

  useEffect(() => {
    const query = searchQuery.trim();

    if (!query || !classId) {
      setIsSearching(false);
      setIsSearchLoading(false);
      setSearchResults([]);
      return;
    }

    const requestId = ++searchRequestRef.current;

    setIsSearching(true);
    setIsSearchLoading(true);

    const timer = setTimeout(async () => {
      try {
        const res = await classDocumentsAPI.searchDocuments({
          q: query,
          classId,
          directoryId,
          limit: 30,
        });

        if (requestId !== searchRequestRef.current) return;

        const documents = (res.data || []).map((doc) =>
          mapDto(doc, directoryId),
        );
        setSearchResults(documents);
      } catch (error) {
        if (requestId !== searchRequestRef.current) return;
        console.error("Lỗi tìm kiếm tài liệu:", error);
        setSearchResults([]);
      } finally {
        if (requestId === searchRequestRef.current) {
          setIsSearchLoading(false);
        }
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      searchRequestRef.current += 1;
    };
  }, [searchQuery, classId, directoryId, mapDto]);

  return {
    searchQuery,
    searchResults,
    setSearchResults,
    isSearching,
    isSearchLoading,
    handleSearch,
    resetSearch,
  };
};
