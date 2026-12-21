import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { FileSearch } from "lucide-react";
import { useDocumentSearch } from "@features/home-search/hooks/useDocumentSearch";
import { HeroSearch } from "@features/home-search/components/HeroSearch";
import { DocumentCard } from "@features/home-search/components/DocumentCard";
import { DocumentAIChatSidebar } from "@/features/document/components/DocumentAIChatSidebar";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { EmptyState } from "@shared/components/ui/EmptyState";
import { Skeleton } from "@shared/components/ui/Skeleton";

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
  const [localViewingDocId, setLocalViewingDocId] = useState<
    string | number | null
  >(null);
  const [selectedExt, setSelectedExt] = useState<string>("all");

  const viewingDocId = localViewingDocId ?? fileIdFromUrl;
  const setViewingDocId = setLocalViewingDocId;

  const handleCloseViewer = () => {
    setViewingDocId(null);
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

  const activeCardDoc = viewingDocId
    ? [...recommendedDocs, ...searchResults].find(
        (d) => String(d.id) === String(viewingDocId),
      )
    : null;

  const isDocsLoading = isSearching ? isSearchLoading : isInitialLoading;

  return (
    <div
      className={`transition-[margin] duration-200 ease-drawer ${
        isGlobalAIOpen ? "lg:mr-[440px]" : ""
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 animate-fade-in">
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

        {isDocsLoading ? (
          <div className="space-y-6" role="status" aria-label="Đang tải tài liệu">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="surface-card p-5 space-y-4">
                  <Skeleton className="h-5 w-14" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2 mt-6" />
                </div>
              ))}
            </div>
          </div>
        ) : activeDocs.length === 0 ? (
          <EmptyState
            icon={<FileSearch size={20} strokeWidth={1.75} />}
            title="Không tìm thấy tài liệu phù hợp"
            description="Thử chọn bộ lọc “Tất cả” hoặc tìm bằng từ khóa ngắn gọn hơn."
            action={
              selectedExt !== "all" || isSearching ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedExt("all");
                    handleSearch("");
                  }}
                  className="btn-ui btn-ui-secondary btn-ui-sm"
                >
                  Đặt lại bộ lọc
                </button>
              ) : undefined
            }
          />
        ) : (
          <>
            {shelfDocs.length > 0 ? (
              <section className="space-y-3.5">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-[15px] font-semibold text-[var(--ink-1)] tracking-[-0.01em]">
                    Đề xuất cho bạn
                  </h2>
                  <span className="text-[12px] text-[var(--ink-3)] tabular-nums">
                    {shelfDocs.length} nổi bật
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {shelfDocs.map((doc) => (
                    <DocumentCard
                      key={doc.id}
                      document={doc}
                      variant="binder"
                      onClick={(id) => setViewingDocId(id)}
                    />
                  ))}
                </div>
              </section>
            ) : null}

            {directoryDocs.length > 0 ? (
              <section className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-[15px] font-semibold text-[var(--ink-1)] tracking-[-0.01em]">
                    {isSearching ? (
                      <>
                        Kết quả cho{" "}
                        <span className="text-[var(--accent-text)]">
                          “{searchQuery}”
                        </span>
                      </>
                    ) : (
                      "Tài liệu khác"
                    )}
                  </h2>
                  <span className="text-[12px] text-[var(--ink-3)] tabular-nums">
                    {directoryDocs.length} mục
                  </span>
                </div>

                <div className="surface-card divide-y divide-[var(--rule)] overflow-hidden">
                  {directoryDocs.map((doc) => (
                    <DocumentCard
                      key={doc.id}
                      document={doc}
                      variant="row"
                      onClick={(id) => setViewingDocId(id)}
                    />
                  ))}
                </div>
              </section>
            ) : null}
          </>
        )}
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
