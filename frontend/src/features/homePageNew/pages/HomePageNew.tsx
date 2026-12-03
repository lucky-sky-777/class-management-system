import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Loader2, Sparkles, SearchX, FileSearch } from "lucide-react";
import { useDocumentSearch } from "@features/homePageNew/hook/useDocumentSearch";
import { HeroSearch } from "@features/homePageNew/components/HeroSearch";
import { RecentSearches } from "@features/homePageNew/components/RecentSearches";
import { DocumentCard } from "@features/homePageNew/components/DocumentCard";
import { DocumentAIChatSidebar } from "@/features/document/components/DocumentAIChatSidebar";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { PageLoader } from "@shared/components/ui/PageLoader";
import { EmptyState } from "@shared/components/ui/EmptyState";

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
  } = useDocumentSearch();

  const [isGlobalAIOpen, setIsGlobalAIOpen] = useState(false);
  const [viewingDocId, setViewingDocId] = useState<string | number | null>(
    null,
  );

  useEffect(() => {
    if (fileIdFromUrl) {
      setViewingDocId(fileIdFromUrl);
    }
  }, [fileIdFromUrl]);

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

  const activeCardDoc = viewingDocId
    ? [...recommendedDocs, ...searchResults].find(
        (d) => String(d.id) === String(viewingDocId),
      )
    : null;

  if (isInitialLoading) {
    return <PageLoader label="Đang tải tài liệu…" />;
  }

  return (
    <div className="min-h-full bg-[var(--bg-paper)] overflow-x-hidden font-sans">
      <div
        className={`transition-[margin] duration-300 ease-[var(--ease-drawer)] py-10 sm:py-14 px-4 sm:px-6 ${
          isGlobalAIOpen ? "lg:mr-[480px]" : ""
        }`}
      >
        <div className="max-w-5xl mx-auto space-y-10 sm:space-y-12">
          <HeroSearch onSearch={handleSearch} currentQuery={searchQuery} />

          {!isSearching && (
            <RecentSearches
              searches={recentSearches}
              onTagClick={handleSearch}
            />
          )}

          <div className="max-w-[900px] mx-auto">
            {isSearching ? (
              <>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <h2 className="text-sm font-sans font-semibold text-[var(--ink-2)]">
                    Kết quả tìm kiếm cho:{" "}
                    <span className="text-[var(--primary-text)]">
                      “{searchQuery}”
                    </span>
                  </h2>
                  {!isSearchLoading && (
                    <span className="text-xs text-[var(--ink-3)] tabular-nums">
                      {searchResults.length} tài liệu
                    </span>
                  )}
                </div>

                {isSearchLoading ? (
                  <div className="flex justify-center py-12">
                    <Loader2
                      className="animate-spin text-[var(--primary)]"
                      size={28}
                    />
                  </div>
                ) : searchResults.length === 0 ? (
                  <EmptyState
                    icon={<SearchX className="w-5 h-5" />}
                    title="Không tìm thấy kết quả phù hợp"
                    description="Hãy thử tìm bằng từ khóa ngắn hơn hoặc kiểm tra lại chính tả."
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {searchResults.map((doc) => (
                      <DocumentCard
                        key={doc.id}
                        document={doc}
                        onClick={(id) => setViewingDocId(id)}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xs font-sans font-semibold text-[var(--ink-3)] uppercase tracking-wider">
                    Gợi ý phù hợp dành cho bạn
                  </h2>
                </div>
                {recommendedDocs.length === 0 ? (
                  <EmptyState
                    icon={<FileSearch className="w-5 h-5" />}
                    title="Chưa có tài liệu gợi ý"
                    description="Tìm kiếm hoặc tham gia lớp học để nhận gợi ý tài liệu phù hợp."
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {recommendedDocs.map((doc) => (
                      <DocumentCard
                        key={doc.id}
                        document={doc}
                        onClick={(id) => setViewingDocId(id)}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Floating AI Assistant */}
      {!isGlobalAIOpen && (
        <div className="fixed bottom-5 right-5 z-[180] animate-fade-in">
          <button
            type="button"
            onClick={() => setIsGlobalAIOpen(true)}
            aria-label="Mở trợ lý AI"
            className="flex items-center gap-2 px-4 h-11 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-sm font-semibold shadow-[var(--shadow-lg)] active:scale-[0.97] transition-[background-color,transform] duration-150"
          >
            <Sparkles size={18} aria-hidden="true" />
            <span>Trợ lý AI</span>
          </button>
        </div>
      )}

      <DocumentAIChatSidebar
        isOpen={isGlobalAIOpen}
        onClose={() => setIsGlobalAIOpen(false)}
        file={null}
      />

      <DocumentViewerModal
        isOpen={!!viewingDocId}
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
