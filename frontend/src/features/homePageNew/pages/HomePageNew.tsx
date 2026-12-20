import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { EmptyState, Icons, Skeleton, UICard, UISectionHeader } from "@/components/lg";
import { useDocumentSearch } from "@features/homePageNew/hook/useDocumentSearch";
import { HeroSearch } from "@features/homePageNew/components/HeroSearch";
import { DocumentCard } from "@features/homePageNew/components/DocumentCard";
import { DocumentAIChatSidebar } from "@/features/document/components/DocumentAIChatSidebar";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { cn } from "@/lib/cn";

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
  const [viewingDocId, setViewingDocId] = useState<string | number | null>(null);
  const [selectedExt, setSelectedExt] = useState<string>("all");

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
    <div className="min-w-0">
      <div
        className={cn(
          "flex flex-col gap-6 transition-all duration-base ease-lg-out",
          isGlobalAIOpen && "lg:mr-[480px]", // lg-audit-ignore: aligns with fixed 480px AI sidebar drawer
        )}
      >
        <HeroSearch
          onSearch={(term) => {
            setSelectedExt("all");
            handleSearch(term);
          }}
          currentQuery={searchQuery}
          recentSearches={!isSearching ? recentSearches : []}
          selectedExt={selectedExt}
          onSelectExt={setSelectedExt}
          onOpenAI={() => setIsGlobalAIOpen(true)}
        />

        {isDocsLoading ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-app-gap sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <UICard key={i} className="flex flex-col gap-3">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="mt-4 h-4 w-1/2" />
                </UICard>
              ))}
            </div>
            <UICard padded={false} className="divide-y divide-hairline">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-3 p-card-ui">
                  <Skeleton className="size-9 rounded-ui-control" />
                  <div className="flex flex-1 flex-col gap-2">
                    <Skeleton className="h-4 w-2/5" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                </div>
              ))}
            </UICard>
          </div>
        ) : activeDocs.length === 0 ? (
          <UICard>
            <EmptyState
              icon={<Icons.Search size={22} />}
              title="Không tìm thấy tài liệu phù hợp"
              body="Thử chọn bộ lọc Tất cả hoặc nhập từ khóa khác ngắn gọn hơn."
            />
          </UICard>
        ) : (
          <>
            {shelfDocs.length > 0 && (
              <section>
                <UISectionHeader
                  title="Đề xuất cho bạn"
                  description="Tài liệu học tập nổi bật từ cộng đồng"
                />
                <div className="grid grid-cols-1 gap-app-gap sm:grid-cols-2 lg:grid-cols-4">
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
            )}

            {directoryDocs.length > 0 && (
              <section>
                <UISectionHeader
                  title={
                    isSearching ? `Kết quả cho "${searchQuery}"` : "Tất cả tài liệu"
                  }
                  action={
                    <span className="text-ui-subhead tabular-nums text-ink-2">
                      {directoryDocs.length} mục
                    </span>
                  }
                />
                <UICard padded={false} className="divide-y divide-hairline overflow-hidden">
                  {directoryDocs.map((doc) => (
                    <DocumentCard
                      key={doc.id}
                      document={doc}
                      variant="row"
                      onClick={(id) => setViewingDocId(id)}
                    />
                  ))}
                </UICard>
              </section>
            )}
          </>
        )}
      </div>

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
