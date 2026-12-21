import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Icons } from "@/components/lg";
import { cn } from "@/lib/cn";
import { useDocumentSearch } from "@features/home-search/hooks/useDocumentSearch";
import { HeroSearch } from "@features/home-search/components/HeroSearch";
import { DocumentCard } from "@features/home-search/components/DocumentCard";
import { DocumentAIChatSidebar } from "@/features/document/components/DocumentAIChatSidebar";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { Button, EmptyState, PageHeader, Skeleton } from "@shared/components/ui";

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
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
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
    <div className={cn("space-y-5", isGlobalAIOpen && "xl:pr-96")}>
      <PageHeader
        title="Khám phá học liệu"
        description="Tìm kiếm giáo trình, đề thi và tài liệu chia sẻ trên toàn hệ thống."
        actions={
          <Button
            variant={isGlobalAIOpen ? "secondary" : "primary"}
            size="md"
            onClick={() => setIsGlobalAIOpen((prev) => !prev)}
            leftIcon={<Icons.Assistant size={16} />}
          >
            {isGlobalAIOpen ? "Đóng trợ lý AI" : "Hỏi trợ lý AI"}
          </Button>
        }
      />

      <div className="rounded-ui-card border border-hairline bg-surface p-4">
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
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-ui-title-3 text-ink">
            {isSearching ? (
              <>
                Kết quả cho{" "}
                <span className="text-accent-strong">“{searchQuery}”</span>
              </>
            ) : (
              "Tài liệu đề xuất"
            )}
          </h2>
          {!isDocsLoading && (
            <span className="shrink-0 text-ui-subhead tabular-nums text-ink-2">
              {activeDocs.length} tài liệu
            </span>
          )}
        </div>

        {isDocsLoading ? (
          <div
            role="status"
            aria-live="polite"
            className="divide-y divide-hairline overflow-hidden rounded-ui-card border border-hairline bg-surface"
          >
            <span className="sr-only">
              {isSearching ? "Đang tìm kiếm tài liệu…" : "Đang tải tài liệu…"}
            </span>
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-4 px-4 py-3.5">
                <Skeleton className="h-4 w-2/5" />
                <Skeleton className="hidden h-4 w-24 md:block" />
                <Skeleton className="hidden h-4 w-28 sm:block" />
                <Skeleton className="ml-auto h-4 w-12" />
              </div>
            ))}
          </div>
        ) : activeDocs.length === 0 ? (
          <div className="rounded-ui-card border border-hairline bg-surface">
            <EmptyState
              icon={<Icons.Search size={22} />}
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
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {activeDocs.map((doc) => (
              <DocumentCard
                key={doc.id}
                document={doc}
                variant="binder"
                onClick={(id) => setLocalViewingDocId(id)}
              />
            ))}
          </div>
        ) : (
          <div className="overflow-hidden rounded-ui-card border border-hairline bg-surface">
            <div className="lg-table__scroll">
              <table className="lg-table">
                <thead>
                  <tr>
                    <th scope="col">Tài liệu</th>
                    <th scope="col" className="hidden md:table-cell">
                      Danh mục
                    </th>
                    <th scope="col" className="hidden sm:table-cell">
                      Người đăng
                    </th>
                    <th scope="col" className="hidden lg:table-cell">
                      Định dạng
                    </th>
                    <th scope="col" className="hidden xl:table-cell">
                      Ngày đăng
                    </th>
                    <th scope="col" data-align="end">
                      Lượt tải
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {activeDocs.map((doc) => (
                    <DocumentCard
                      key={doc.id}
                      document={doc}
                      variant="row"
                      onClick={(id) => setLocalViewingDocId(id)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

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
