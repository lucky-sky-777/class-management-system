import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { FileSearch } from "lucide-react";
import { useDocumentSearch } from "@features/home-search/hooks/useDocumentSearch";
import { HeroSearch } from "@features/home-search/components/HeroSearch";
import { DocumentCard } from "@features/home-search/components/DocumentCard";
import { DocumentAIChatSidebar } from "@/features/document/components/DocumentAIChatSidebar";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { EmptyState, LoadingPanel } from "@shared/components/ui/States";

export const HomePageNew = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const viewingDocId = searchParams.get("fileId");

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
  const [selectedExt, setSelectedExt] = useState<string>("all");

  const openViewer = (id: string | number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("fileId", String(id));
      return next;
    });
  };

  const handleCloseViewer = () => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete("fileId");
        return next;
      },
      { replace: true },
    );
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
    <div className="min-h-full bg-[var(--bg-paper)] pb-16">
      <div
        className={`transition-[margin-right] duration-200 ease-[var(--ease-drawer)] ${
          isGlobalAIOpen ? "lg:mr-[440px]" : ""
        }`}
      >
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

        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-7 space-y-10">
          {isDocsLoading ? (
            <LoadingPanel
              label={
                isSearching ? "Đang tìm kiếm tài liệu…" : "Đang tải tài liệu…"
              }
            />
          ) : activeDocs.length === 0 ? (
            <EmptyState
              icon={<FileSearch size={20} />}
              title="Không tìm thấy tài liệu phù hợp"
              description="Thử chọn bộ lọc Tất cả hoặc nhập từ khóa ngắn gọn hơn."
            />
          ) : (
            <>
              {shelfDocs.length > 0 ? (
                <section aria-labelledby="rec-heading" className="space-y-3.5">
                  <div className="flex items-baseline justify-between">
                    <h1
                      id="rec-heading"
                      className="text-[20px] font-semibold text-[var(--ink-1)] tracking-[-0.018em]"
                    >
                      Đề xuất cho bạn
                    </h1>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {shelfDocs.map((doc) => (
                      <DocumentCard
                        key={doc.id}
                        document={doc}
                        variant="binder"
                        onClick={openViewer}
                      />
                    ))}
                  </div>
                </section>
              ) : null}

              {directoryDocs.length > 0 ? (
                <section aria-labelledby="dir-heading" className="space-y-3">
                  <div className="flex items-baseline justify-between">
                    <h2
                      id="dir-heading"
                      className="text-[15px] font-semibold text-[var(--ink-1)]"
                    >
                      {isSearching
                        ? `Kết quả cho “${searchQuery}”`
                        : "Tất cả tài liệu"}
                    </h2>
                    <span className="text-[12px] text-[var(--ink-3)] tabular-nums">
                      {directoryDocs.length} mục
                    </span>
                  </div>

                  <div className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-2xl divide-y divide-[var(--rule)] overflow-hidden">
                    {directoryDocs.map((doc) => (
                      <DocumentCard
                        key={doc.id}
                        document={doc}
                        variant="row"
                        onClick={openViewer}
                      />
                    ))}
                  </div>
                </section>
              ) : null}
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
