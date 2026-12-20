import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icons, UICard, UISectionHeader } from "@/components/lg";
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
  LoadingState,
} from "@shared/components/ui";

export const FavoritePage = () => {
  const navigate = useNavigate();
  const showToast = useToastStore((state) => state.showToast);
  const { favorites, isLoading: isListLoading, error, refresh } = useFavorites();

  const [selectedFileId, setSelectedFileId] = useState<string | number | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  const {
    fileDetail,
    isLoading: isDetailLoading,
    handleToggleLike,
  } = useDocumentDetail(selectedFileId);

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
    return <LoadingState size="lg" label="Đang tải tài liệu yêu thích…" />;
  }

  return (
    <div className="space-y-6">
      {selectedFileId !== null ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3 border-b border-hairline pb-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBackToList}
              leftIcon={<Icons.ArrowLeft size={16} />}
            >
              Quay lại danh sách
            </Button>
            <div className="hidden h-4 w-px bg-hairline-strong sm:block" aria-hidden="true" />
            <h2 className="truncate text-ui-title-3 text-ink">Chi tiết tài liệu</h2>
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
        <div className="space-y-4">
          <UISectionHeader
            title="Tài liệu đã lưu"
            description="Các tài liệu bạn đã đánh dấu để xem lại nhanh chóng."
            action={
              favorites.length > 0 ? (
                <span className="shrink-0 text-ui-subhead tabular-nums text-ink-2">
                  {favorites.length} tài liệu
                </span>
              ) : undefined
            }
          />

          {error ? (
            <ErrorState message={error} onRetry={refresh} />
          ) : favorites.length === 0 ? (
            <UICard>
              <EmptyState
                icon={<Icons.Heart size={22} />}
                title="Chưa có tài liệu yêu thích"
                description="Nhấn biểu tượng lưu trên tài liệu bạn quan tâm để truy cập lại tại đây."
                action={
                  <Button variant="primary" size="sm" onClick={() => navigate("/")}>
                    Khám phá học liệu
                  </Button>
                }
              />
            </UICard>
          ) : (
            <div className="grid grid-cols-1 gap-app-gap sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {favorites.map((file) => (
                <FilePreviewCard
                  key={file.id}
                  file={file}
                  onClick={() => setSelectedFileId(file.id)}
                />
              ))}
            </div>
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
