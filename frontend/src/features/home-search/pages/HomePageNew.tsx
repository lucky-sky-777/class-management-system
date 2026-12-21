import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import * as Icons from "@/components/lg/icons";
import { useDocumentSearch } from "@features/home-search/hooks/useDocumentSearch";
import { HeroSearch } from "@features/home-search/components/HeroSearch";
import { DocumentCard } from "@features/home-search/components/DocumentCard";
import { DocumentAIChatSidebar } from "@/features/document/components/DocumentAIChatSidebar";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import {
  Button,
  Card,
  EmptyState,
  PageHeader,
  Skeleton,
} from "@shared/components/ui";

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
    <div className="space-y-6">
      <PageHeader
        title="Học liệu mở"
        description="Tìm kiếm giáo trình, đề thi và tài liệu học tập được chia sẻ từ cộng đồng."
        actions={
          <Button
            variant="outline"
            size="md"
            onClick={() => setIsGlobalAIOpen(true)}
            leftIcon={<Icons.Assistant size={16} />}
          >
            Hỏi Trợ lý AI
          </Button>
        }
      />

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
      />

      {isDocsLoading ? (
        <div className="space-y-6" role="status" aria-live="polite">
          <span className="sr-only">
            {isSearching ? "Đang tìm kiếm tài liệu…" : "Đang tải tài liệu…"}
          </span>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Card key={i} className="space-y-3 p-4">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <div className="flex justify-between border-t border-hairline pt-3">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-3.5 w-10" />
                </div>
              </Card>
            ))}
          </div>
          <Card className="divide-y divide-hairline">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3.5">
                <Skeleton className="size-8 shrink-0 rounded-md" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
            ))}
          </Card>
        </div>
      ) : activeDocs.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Icons.Search size={20} />}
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
        </Card>
      ) : (
        <>
          {shelfDocs.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-ink">Đề xuất cho bạn</h2>
                <span className="text-xs tabular-nums text-ink-3">
                  {shelfDocs.length} nổi bật
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
                {shelfDocs.map((doc) => (
                  <DocumentCard
                    key={doc.id}
                    document={doc}
                    variant="featured"
                    onClick={(id) => setLocalViewingDocId(id)}
                  />
                ))}
              </div>
            </section>
          )}

          {directoryDocs.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-ink">
                  {isSearching ? (
                    <>
                      Kết quả cho{" "}
                      <span className="text-accent-strong">“{searchQuery}”</span>
                    </>
                  ) : (
                    "Tất cả tài liệu"
                  )}
                </h2>
                <span className="shrink-0 text-xs tabular-nums text-ink-3">
                  {directoryDocs.length} tài liệu
                </span>
              </div>

              <Card>
                <div className="hidden grid-cols-12 gap-4 border-b border-hairline bg-surface-2/70 px-4 py-2.5 text-xs font-medium text-ink-2 md:grid">
                  <span className="col-span-6">Tài liệu</span>
                  <span className="col-span-2">Chuyên mục</span>
                  <span className="col-span-2">Người đăng</span>
                  <span className="col-span-2 text-right">Lượt tải</span>
                </div>
                <div className="divide-y divide-hairline">
                  {directoryDocs.map((doc) => (
                    <DocumentCard
                      key={doc.id}
                      document={doc}
                      variant="row"
                      onClick={(id) => setLocalViewingDocId(id)}
                    />
                  ))}
                </div>
              </Card>
            </section>
          )}
        </>
      )}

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
