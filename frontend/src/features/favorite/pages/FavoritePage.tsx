import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Heart } from "lucide-react";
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-20">
      {selectedFileId !== null ? (
        <div className="animate-fade-up space-y-5">
          <div className="flex flex-wrap items-center gap-3 pb-3 border-b border-[var(--rule)]">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBackToList}
              leftIcon={<ArrowLeft size={16} aria-hidden="true" />}
            >
              Quay lại danh sách
            </Button>
            <div className="h-4 w-px bg-[var(--rule-md)] hidden sm:block" aria-hidden="true" />
            <h1 className="text-lg font-bold text-[var(--ink-1)] truncate">
              Chi tiết tài liệu
            </h1>
          </div>

          {isDetailLoading || !fileDetail ? (
            <LoadingState size="lg" label="Đang tải nội dung tài liệu…" />
          ) : (
            <div className="flex flex-col lg:flex-row gap-6">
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
        <div className="animate-fade-in space-y-6">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[var(--rule)]">
            <div>
              <h1 className="text-2xl font-bold text-[var(--ink-1)] tracking-tight">
                Tài liệu yêu thích
              </h1>
              <p className="text-sm text-[var(--ink-3)] mt-1">
                Các tài liệu bạn đã lưu để xem lại nhanh chóng.
              </p>
            </div>
            {favorites.length > 0 && (
              <span className="tabular-nums text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--bg-surface-2)] text-[var(--ink-2)] border border-[var(--rule)] shrink-0">
                {favorites.length} tài liệu
              </span>
            )}
          </div>

          {error ? (
            <ErrorState message={error} onRetry={refresh} />
          ) : favorites.length === 0 ? (
            <EmptyState
              icon={<Heart size={22} />}
              title="Chưa có tài liệu yêu thích"
              description="Nhấn biểu tượng lưu trên tài liệu bạn quan tâm để truy cập lại tại đây."
              action={
                <Button variant="primary" size="sm" onClick={() => navigate("/")}>
                  Khám phá học liệu
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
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
