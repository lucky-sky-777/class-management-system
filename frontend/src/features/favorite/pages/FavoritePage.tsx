import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icons, SegmentedControl } from "@/components/lg";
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
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  PageHeader,
} from "@shared/components/ui";

export const FavoritePage = () => {
  const navigate = useNavigate();
  const showToast = useToastStore((state) => state.showToast);
  const { favorites, isLoading: isListLoading, error, refresh } = useFavorites();

  const [selectedFileId, setSelectedFileId] = useState<string | number | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  const {
    fileDetail,
    isLoading: isDetailLoading,
    handleToggleLike,
  } = useDocumentDetail(selectedFileId);

  const filteredFavorites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return favorites;
    return favorites.filter((f) => {
      const fExtra = f as typeof f & { fileName?: string; creator_display_name?: string };
      const name = (f.name || fExtra.fileName || "").toLowerCase();
      const uploader = (f.uploader || fExtra.creator_display_name || "").toLowerCase();
      return name.includes(q) || uploader.includes(q);
    });
  }, [favorites, searchQuery]);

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
    <div className="space-y-5">
      {selectedFileId !== null ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5 border-b border-hairline pb-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleBackToList}
              leftIcon={<Icons.ArrowLeft size={15} />}
            >
              Quay lại danh sách
            </Button>
            <h1 className="truncate text-ui-title-3 text-ink">Chi tiết tài liệu đã lưu</h1>
          </div>

          {isDetailLoading || !fileDetail ? (
            <LoadingState size="lg" label="Đang tải nội dung tài liệu…" />
          ) : (
            <div className="flex flex-col gap-5 lg:flex-row">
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
        <>
          <PageHeader
            title="Đã lưu"
            description="Các tài liệu bạn đánh dấu để mở lại nhanh chóng."
            meta={
              favorites.length > 0 ? (
                <span className="rounded-pill bg-surface-2 px-2 py-0.5 text-ui-caption tabular-nums text-ink-2">
                  {favorites.length} tài liệu
                </span>
              ) : undefined
            }
          />

          {favorites.length > 0 && (
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="w-full sm:max-w-sm">
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Lọc tài liệu đã lưu…"
                  aria-label="Lọc tài liệu đã lưu"
                  leftIcon={<Icons.Search size={15} />}
                />
              </div>

              <div className="self-end sm:self-auto">
                <SegmentedControl
                  aria-label="Chế độ hiển thị"
                  size="sm"
                  value={viewMode}
                  onChange={setViewMode}
                  options={[
                    { value: "list", label: <Icons.List size={16} /> },
                    { value: "grid", label: <Icons.Grid size={16} /> },
                  ]}
                />
              </div>
            </div>
          )}

          {error ? (
            <ErrorState message={error} onRetry={refresh} />
          ) : favorites.length === 0 ? (
            <div className="rounded-ui-card border border-hairline bg-surface">
              <EmptyState
                icon={<Icons.Heart size={22} />}
                title="Chưa có tài liệu nào được lưu"
                description="Nhấn biểu tượng lưu trên tài liệu bạn quan tâm để truy cập lại tại đây."
                action={
                  <Button variant="primary" size="sm" onClick={() => navigate("/")}>
                    Khám phá học liệu
                  </Button>
                }
              />
            </div>
          ) : filteredFavorites.length === 0 ? (
            <div className="rounded-ui-card border border-hairline bg-surface">
              <EmptyState
                icon={<Icons.Search size={22} />}
                title="Không tìm thấy tài liệu phù hợp"
                description="Thử nhập từ khóa khác ngắn gọn hơn."
                action={
                  <Button variant="outline" size="sm" onClick={() => setSearchQuery("")}>
                    Xóa bộ lọc
                  </Button>
                }
              />
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
            <div className="flex flex-col gap-2">
              {filteredFavorites.map((file) => (
                <FilePreviewCard
                  key={file.id}
                  file={file}
                  viewMode="list"
                  onClick={() => setSelectedFileId(file.id)}
                />
              ))}
            </div>
          )}
        </>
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
