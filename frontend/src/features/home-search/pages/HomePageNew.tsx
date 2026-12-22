import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { readFileId } from "@app/router/params";
import { Icons, DocumentIcon } from "@shared/components/icons";
import { useDocumentSearch } from "@features/home-search/hooks/useDocumentSearch";
import { HeroSearch } from "@features/home-search/components/HeroSearch";
import { DocumentCard } from "@features/home-search/components/DocumentCard";
import { DocumentAIChatSidebar } from "@/features/document/components/DocumentAIChatSidebar";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  SectionHeader,
  Skeleton,
  type BadgeVariant,
} from "@shared/components/ui";

function getBadgeVariant(ext: string): { variant: BadgeVariant; label: string } {
  switch (ext) {
    case "pdf":
      return { variant: "danger", label: "PDF" };
    case "doc":
    case "docx":
      return { variant: "info", label: "Word" };
    case "ppt":
    case "pptx":
      return { variant: "warning", label: "Slide" };
    case "xls":
    case "xlsx":
      return { variant: "success", label: "Excel" };
    default:
      return { variant: "neutral", label: ext ? ext.toUpperCase() : "Tệp" };
  }
}

export const HomePageNew = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const fileIdFromUrl = readFileId(searchParams);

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
  const fmt = useMemo(() => new Intl.NumberFormat("vi-VN"), []);

  return (
    <div className="space-y-8">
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
        <div className="space-y-6" role="status" aria-live="polite">
          <span className="sr-only">
            {isSearching ? "Đang tìm kiếm tài liệu…" : "Đang tải tài liệu…"}
          </span>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Card key={i} padded className="space-y-4">
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <div className="flex justify-between pt-3">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-10" />
                </div>
              </Card>
            ))}
          </div>
          <Card className="divide-y divide-hairline overflow-hidden">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 p-4">
                <Skeleton className="size-9 shrink-0 rounded-ui-control" />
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
              <SectionHeader
                title="Đề xuất cho bạn"
                description="Tài liệu nổi bật phù hợp với ngành học và sở thích của bạn."
                action={
                  <span className="text-xs font-medium tabular-nums text-ink-2">
                    {shelfDocs.length} nổi bật
                  </span>
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
            <section className="space-y-3">
              <SectionHeader
                title={
                  isSearching ? (
                    <>
                      Kết quả tìm kiếm cho{" "}
                      <span className="text-accent-strong">“{searchQuery}”</span>
                    </>
                  ) : (
                    "Thư viện học liệu"
                  )
                }
                action={
                  <div className="flex items-center gap-3">
                    {isSearching && (
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => handleSearch("")}
                      >
                        Xóa tìm kiếm
                      </Button>
                    )}
                    <span className="text-xs font-medium tabular-nums text-ink-2">
                      {directoryDocs.length} tài liệu
                    </span>
                  </div>
                }
              />

              {/* Search results use rich row view to show matching chunkText snippets */}
              {isSearching ? (
                <Card className="divide-y divide-hairline overflow-hidden">
                  {directoryDocs.map((doc) => (
                    <DocumentCard
                      key={doc.id}
                      document={doc}
                      variant="row"
                      onClick={(id) => setLocalViewingDocId(id)}
                    />
                  ))}
                </Card>
              ) : (
                <>
                  {/* Desktop structured data table */}
                  <Card className="hidden overflow-hidden md:block">
                    <div className="lg-table__scroll">
                      <table className="lg-table">
                        <thead>
                          <tr>
                            <th scope="col">Tài liệu</th>
                            <th scope="col">Chủ đề / Nhóm</th>
                            <th scope="col">Định dạng</th>
                            <th scope="col">Tác giả</th>
                            <th scope="col" data-align="end">
                              Lượt tải
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {directoryDocs.map((doc) => {
                            const ext = doc.fileExtension?.toLowerCase() || "";
                            const badge = getBadgeVariant(ext);
                            return (
                              <tr
                                key={doc.id}
                                onClick={() => setLocalViewingDocId(doc.id)}
                                className="group cursor-pointer"
                              >
                                <td className="max-w-sm">
                                  <div className="flex items-center gap-3">
                                    <DocumentIcon extension={ext} size={18} />
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setLocalViewingDocId(doc.id);
                                      }}
                                      className="cursor-pointer truncate text-left font-medium text-ink group-hover:text-accent-strong"
                                    >
                                      {doc.title}
                                    </button>
                                  </div>
                                </td>
                                <td className="max-w-48 truncate text-ink-2">
                                  {doc.category || "—"}
                                </td>
                                <td>
                                  <Badge variant={badge.variant}>{badge.label}</Badge>
                                </td>
                                <td className="max-w-40 truncate text-ink-2">
                                  {doc.author || "—"}
                                </td>
                                <td data-align="end" className="tabular-nums text-ink-2">
                                  {fmt.format(Number(doc.downloads) || 0)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </Card>

                  {/* Mobile compact list */}
                  <Card className="divide-y divide-hairline overflow-hidden md:hidden">
                    {directoryDocs.map((doc) => (
                      <DocumentCard
                        key={doc.id}
                        document={doc}
                        variant="row"
                        onClick={(id) => setLocalViewingDocId(id)}
                      />
                    ))}
                  </Card>
                </>
              )}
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
