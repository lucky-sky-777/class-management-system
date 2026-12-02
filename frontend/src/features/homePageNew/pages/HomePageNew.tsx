// src/features/homePageNew/pages/HomePageNew.tsx
import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useDocumentSearch } from "@features/homePageNew/hook/useDocumentSearch";
import { HeroSearch } from "@features/homePageNew/components/HeroSearch";
import { DocumentCard } from "@features/homePageNew/components/DocumentCard";
import { DocumentAIChatSidebar } from "@/features/document/components/DocumentAIChatSidebar";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";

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
    <div className="min-h-screen bg-[var(--bg-surface-2)]/40 overflow-x-hidden font-sans pb-20">
      <div
        className={`transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
          isGlobalAIOpen ? "lg:mr-[480px]" : ""
        }`}
      >
        {/* Thanh Command Bar cố định trên cùng - Hiển thị ngay lập tức */}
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

        {/* Không gian nội dung */}
        <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-12">
          {isDocsLoading ? (
            <div className="flex flex-col items-center justify-center min-h-[320px] space-y-4">
              <div className="animate-in fade-in duration-300 flex flex-col items-center space-y-4">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[var(--warm-400)]"></div>
                <p className="text-ink-2 text-sm font-medium">
                  {isSearching
                    ? "Đang tìm kiếm tài liệu..."
                    : "Đang tải tài liệu..."}
                </p>
              </div>
            </div>
          ) : activeDocs.length === 0 ? (
            <div className="py-20 text-center space-y-1.5">
              <p className="text-base font-semibold text-[var(--ink-1)]">
                Không tìm thấy tài liệu phù hợp
              </p>
              <p className="text-xs text-[var(--ink-3)]">
                Thử chọn bộ lọc "Tất cả" hoặc nhập từ khóa khác ngắn gọn hơn.
              </p>
            </div>
          ) : (
            <>
              {/* Kệ trưng bày 4 bìa ấn phẩm nổi bật */}
              {shelfDocs.length > 0 && (
                <section className="space-y-4">
                  <div className="flex items-baseline justify-between">
                    <h2 className="text-sm font-bold text-[var(--ink-1)]">
                      Đề xuất cho bạn
                    </h2>
                    <span className="text-xs text-[var(--ink-3)]">
                      Bấm vào bìa để đọc trực tiếp
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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

              {/* Danh sách mục lục tinh gọn */}
              {directoryDocs.length > 0 && (
                <section className="space-y-2">
                  <div className="flex items-center justify-between pb-2 border-b border-[var(--rule)]">
                    <h2 className="text-sm font-bold text-[var(--ink-1)]">
                      {isSearching ? (
                        <>
                          Kết quả cho{" "}
                          <span className="text-[var(--primary)]">
                            "{searchQuery}"
                          </span>
                        </>
                      ) : (
                        "Tất cả tài liệu"
                      )}
                    </h2>
                    <span className="text-xs text-[var(--ink-3)]">
                      {directoryDocs.length} mục
                    </span>
                  </div>

                  <div className="divide-y divide-[var(--rule)]/60">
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
              )}
            </>
          )}
        </main>
      </div>

      {/* Sidebar Chat AI */}
      <DocumentAIChatSidebar
        isOpen={isGlobalAIOpen}
        onClose={() => setIsGlobalAIOpen(false)}
        file={null}
      />

      {/* Modal Xem Tài Liệu */}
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
