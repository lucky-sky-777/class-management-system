import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icons } from "@shared/components/icons";
import { useFavorites } from "@/features/favorite/hooks/useFavorites";
import { useDocumentDetail } from "@/features/document/hooks/useDocumentDetail";
import { FilePreviewCard } from "@/features/document/components/FilePreviewCard";
import { DocumentPreview } from "@/features/document/components/DocumentPreview";
import { DocumentSidebar } from "@/features/document/components/DocumentSidebar";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { classDocumentsAPI } from "@/features/document/api";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  SearchInput,
  Tabs,
} from "@shared/components/ui";

const EXT_FILTERS = [
  { id: "all", label: "Tất cả" },
  { id: "pdf", label: "PDF" },
  { id: "doc", label: "Word" },
  { id: "ppt", label: "Slide" },
  { id: "xls", label: "Excel" },
];

export const FavoritePage = () => {
  const navigate = useNavigate();
  const showToast = useToastStore((state) => state.showToast);
  const { favorites, isLoading: isListLoading, error, refresh } = useFavorites();

  const [selectedFileId, setSelectedFileId] = useState<string | number | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedExt, setSelectedExt] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const {
    fileDetail,
    isLoading: isDetailLoading,
    handleToggleLike,
  } = useDocumentDetail(selectedFileId);

  const filteredFavorites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return favorites.filter((file) => {
      const ext = (file.fileExtension || "").toLowerCase();
      if (selectedExt !== "all" && !ext.startsWith(selectedExt)) return false;
      if (!q) return true;
      return (
        file.name.toLowerCase().includes(q) ||
        Boolean(file.uploader?.toLowerCase().includes(q))
      );
    });
  }, [favorites, searchQuery, selectedExt]);

  const handleBackToList = () => {
    setSelectedFileId(null);
    refresh();
  };

  const handleDownload = async () => {
    if (!fileDetail) return;
    try {
      const blob = await classDocumentsAPI.downloadFile(fileDetail.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileDetail.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Đã bắt đầu tải xuống tài liệu.", ToastType.SUCCESS);
    } catch (err) {
      console.error("Lỗi tải xuống tài liệu:", err);
      showToast("Không thể tải tài liệu về máy.", ToastType.ERROR);
    }
  };

  if (isListLoading && !selectedFileId) {
    return <LoadingState size="lg" label="Đang tải tài liệu đã lưu…" />;
  }

  return (
    <div className="space-y-6">
      {selectedFileId !== null ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3 text-sm">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBackToList}
              leftIcon={<Icons.ArrowLeft size={15} />}
            >
              Đã lưu
            </Button>
            <Icons.ChevronRight size={14} className="text-ink-3" />
            <span className="truncate font-semibold text-ink">
              {fileDetail?.name || "Chi tiết tài liệu"}
            </span>
          </div>

          {isDetailLoading || !fileDetail ? (
            <LoadingState size="lg" label="Đang tải nội dung tài liệu…" />
          ) : (
            <div className="flex flex-col gap-6 lg:flex-row">
              <DocumentPreview
                file={fileDetail}
                onOpenFullScreen={() => setIsViewerOpen(true)}
                onToggleLike={handleToggleLike}
              />
              <DocumentSidebar
                file={fileDetail}
                onDownload={handleDownload}
                onToggleLike={handleToggleLike}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-ink">
                Tài liệu đã lưu
              </h1>
              <p className="mt-1 text-sm text-ink-2">
                Các tài liệu bạn đã đánh dấu để truy cập lại nhanh chóng.
              </p>
            </div>
            {favorites.length > 0 && (
              <span className="text-xs font-medium tabular-nums text-ink-2">
                {favorites.length} tài liệu đã lưu
              </span>
            )}
          </div>

          {favorites.length > 0 && (
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-3 shadow-xs lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 flex-1 lg:max-w-md">
                <SearchInput
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Tìm trong tài liệu đã lưu…"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Tabs
                  items={EXT_FILTERS}
                  value={selectedExt}
                  onChange={setSelectedExt}
                  variant="segmented"
                  ariaLabel="Lọc định dạng tài liệu đã lưu"
                />
                <Tabs
                  variant="segmented"
                  ariaLabel="Chế độ hiển thị"
                  value={viewMode}
                  onChange={setViewMode}
                  items={[
                    { id: "grid", label: "", icon: <Icons.Grid size={15} />, ariaLabel: "Chế độ lưới" },
                    { id: "list", label: "", icon: <Icons.List size={15} />, ariaLabel: "Chế độ danh sách" },
                  ]}
                />
              </div>
            </div>
          )}

          {error ? (
            <ErrorState message={error} onRetry={refresh} />
          ) : favorites.length === 0 ? (
            <Card>
              <EmptyState
                icon={<Icons.Bookmark size={20} />}
                title="Chưa có tài liệu đã lưu"
                description="Nhấn biểu tượng lưu trên bất kỳ tài liệu nào để truy cập lại nhanh tại đây."
                action={
                  <Button variant="primary" size="sm" onClick={() => navigate("/")}>
                    Khám phá học liệu
                  </Button>
                }
              />
            </Card>
          ) : filteredFavorites.length === 0 ? (
            <Card>
              <EmptyState
                icon={<Icons.Search size={20} />}
                title="Không tìm thấy tài liệu phù hợp"
                description="Thử xóa từ khóa hoặc chuyển bộ lọc định dạng về Tất cả."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedExt("all");
                    }}
                  >
                    Đặt lại bộ lọc
                  </Button>
                }
              />
            </Card>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredFavorites.map((file) => (
                <FilePreviewCard
                  key={file.id}
                  file={file}
                  viewMode="grid"
                  onClick={() => setSelectedFileId(file.id)}
                />
              ))}
            </div>
          ) : (
            <Card className="divide-y divide-border overflow-hidden">
              {filteredFavorites.map((file) => (
                <FilePreviewCard
                  key={file.id}
                  file={file}
                  viewMode="list"
                  onClick={() => setSelectedFileId(file.id)}
                />
              ))}
            </Card>
          )}
        </div>
      )}

      {fileDetail && (
        <DocumentViewerModal
          isOpen={isViewerOpen}
          onClose={() => setIsViewerOpen(false)}
          documentId={fileDetail.id}
          initialFile={fileDetail}
        />
      )}
    </div>
  );
};
