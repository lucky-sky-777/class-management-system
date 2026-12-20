import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { SearchX } from "lucide-react";
import { useDocumentSearch } from "@features/home-search/hooks/useDocumentSearch";
import { HeroSearch } from "@features/home-search/components/HeroSearch";
import { DocumentCard } from "@features/home-search/components/DocumentCard";
import { DocumentAIChatSidebar } from "@/features/document/components/DocumentAIChatSidebar";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { Button, EmptyState, Skeleton } from "@shared/components/ui";

export const HomePageNew = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const fileIdFromUrl = searchParams.get("fileId");

  const {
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
  } = useDocumentSearch();

  const [isGlobalAIOpen, setIsGlobalAIOpen] = useState(false);
  const [localViewingDocId, setLocalViewingDocId] = useState<string | number | null>(null);
  const viewingDocId = fileIdFromUrl ?? localViewingDocId;
  const [selectedExt, setSelectedExt] = useState<string>("all");

  const handleCloseViewer = () => {
    setLocalViewingDocId(null);
    if (fileIdFromUrl) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete("fileId");
          return next;
        },
        { replace: true },
      );
    }
  };

  const activeDocs = useMemo(() => {
    const raw = isSearching ? searchResults : recommendedDocs;
    if (selectedExt === "all") return raw;
    return raw.filter((d) =>
      (d.fileExtension || "").toLowerCase().startsWith(selectedExt),
    );
  }, [isSearching, searchResults, recommendedDocs, selectedExt]);

  const shelfDocs = !isSearching ? activeDocs.slice(0, 4) : [];
  const directoryDocs = !isSearching ? activeDocs.slice(4) : activeDocs;

  const activeCardDoc = useMemo(() => {
    if (!viewingDocId) return null;
    return (
      [...recommendedDocs, ...searchResults].find(
        (d) => String(d.id) === String(viewingDocId),
      ) ?? null
    );
  }, [viewingDocId, recommendedDocs, searchResults]);

  const isDocsLoading = isSearching ? isSearchLoading : isInitialLoading;

  return (
    <div className="min-h-full bg-[var(--bg-paper)] overflow-x-clip pb-20">
      <div className={isGlobalAIOpen ? "xl:mr-[440px]" : ""}>
        <HeroSearch
          onSearch={(term) => {
            setSelectedExt("all");
            handleSearch(term);
          }}
          currentQuery={searchQuery}
          recentSearches={!isSearching ? recentSearches : []}
          onDeleteHistory={handleDeleteHistory}
          onClearHistory={handleClearHistory}
          selectedExt={selectedExt}
          onSelectExt={setSelectedExt}
          onOpenAI={() => setIsGlobalAIOpen(true)}
        />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-10">
          {isDocsLoading ? (
            <div className="space-y-8" role="status" aria-live="polite">
              <span className="sr-only">
                {isSearching ? "Đang tìm kiếm tài liệu…" : "Đang tải tài liệu…"}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="rounded-[var(--r-lg)] border border-[var(--rule)] bg-[var(--bg-surface)] p-5 space-y-4 h-[196px]"
                  >
                    <Skeleton className="h-5 w-16" />
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-2/3" />
                    <div className="pt-4 flex justify-between">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-4 w-10" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="rounded-[var(--r-lg)] border border-[var(--rule)] bg-[var(--bg-surface)] p-4 flex items-center gap-3"
                  >
                    <Skeleton className="h-10 w-10 rounded-[var(--r-md)] shrink-0" />
                    <div className="flex-1 space-y-2 min-w-0">
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeDocs.length === 0 ? (
            <EmptyState
              icon={<SearchX size={22} />}
              title="Không tìm thấy tài liệu phù hợp"
              description="Thử chuyển bộ lọc định dạng về “Tất cả” hoặc nhập từ khóa ngắn gọn hơn."
              action={
                (selectedExt !== "all" || isSearching) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedExt("all");
                      if (isSearching) handleSearch("");
                    }}
                  >
                    Đặt lại bộ lọc
                  </Button>
                )
              }
            />
          ) : (
            <>
              {shelfDocs.length > 0 && (
                <section className="space-y-4" aria-labelledby="recommended-heading">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2
                      id="recommended-heading"
                      className="text-base font-bold text-[var(--ink-1)] tracking-tight"
                    >
                      Đề xuất cho bạn
                    </h2>
                    <span className="text-xs text-[var(--ink-3)] tabular-nums">
                      {shelfDocs.length} nổi bật
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {shelfDocs.map((doc) => (
                      <DocumentCard
                        key={doc.id}
                        document={doc}
                        variant="binder"
                        onClick={(id) => setLocalViewingDocId(id)}
                      />
                    ))}
                  </div>
                </section>
              )}

              {directoryDocs.length > 0 && (
                <section className="space-y-3" aria-labelledby="directory-heading">
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--rule)]">
                    <h2
                      id="directory-heading"
                      className="text-base font-bold text-[var(--ink-1)] tracking-tight truncate"
                    >
                      {isSearching ? (
                        <>
                          Kết quả cho{" "}
                          <span className="text-[var(--primary)]">
                            “{searchQuery}”
                          </span>
                        </>
                      ) : (
                        "Tất cả tài liệu"
                      )}
                    </h2>
                    <span className="text-xs font-medium text-[var(--ink-3)] tabular-nums shrink-0">
                      {directoryDocs.length} tài liệu
                    </span>
                  </div>

                  <div className="rounded-[var(--r-xl)] border border-[var(--rule)] bg-[var(--bg-surface)] divide-y divide-[var(--rule)] overflow-hidden">
                    {directoryDocs.map((doc) => (
                      <DocumentCard
                        key={doc.id}
                        document={doc}
                        variant="row"
                        onClick={(id) => setLocalViewingDocId(id)}
                      />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>

      <DocumentAIChatSidebar
        isOpen={isGlobalAIOpen}
        onClose={() => setIsGlobalAIOpen(false)}
        file={null}
      />

      <DocumentViewerModal
        isOpen={Boolean(viewingDocId)}
        onClose={handleCloseViewer}
        documentId={viewingDocId}
        initialFile={
          activeCardDoc
            ? {
                id: activeCardDoc.id,
                name: activeCardDoc.title,
                uploader: activeCardDoc.author,
                uploadDate: activeCardDoc.date,
                fileExtension: activeCardDoc.fileExtension,
                downloads: Number(activeCardDoc.downloads) || 0,
              }
            : null
        }
      />
    </div>
  );
};
