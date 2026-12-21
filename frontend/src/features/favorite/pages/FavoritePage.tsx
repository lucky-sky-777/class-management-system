import { useState } from "react";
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
import { EmptyState, ErrorState, LoadingPanel } from "@shared/components/ui/States";

export const FavoritePage = () => {
  const showToast = useToastStore((s) => s.showToast);
  const { favorites, isLoading: isListLoading, error, refresh } = useFavorites();

  const [selectedFileId, setSelectedFileId] = useState<string | number | null>(
    null,
  );
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  const {
    fileDetail,
    isLoading: isDetailLoading,
    handleToggleLike,
  } = useDocumentDetail(selectedFileId);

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
    } catch {
      showToast("Không thể tải tài liệu về máy.", ToastType.ERROR);
    }
  };

  if (isListLoading) {
    return <LoadingPanel label="Đang tải tài liệu đã lưu…" />;
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <ErrorState description={error} onRetry={refresh} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-6">
      {selectedFileId && fileDetail ? (
        <div className="space-y-5 animate-ui-fade">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSelectedFileId(null)}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-[13px] font-medium text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Quay lại
            </button>
            <span className="h-4 w-px bg-[var(--rule)]" aria-hidden="true" />
            <h1 className="text-[17px] font-semibold text-[var(--ink-1)] truncate">
              {fileDetail.name}
            </h1>
          </div>

          {isDetailLoading ? (
            <LoadingPanel label="Đang tải chi tiết…" />
          ) : (
            <div className="flex flex-col lg:flex-row gap-6">
              <DocumentPreview
                file={fileDetail}
                onOpenFullScreen={() => setIsViewerOpen(true)}
              />
              <DocumentSidebar
                file={fileDetail}
                onDownload={handleDownload}
                onToggleLike={() => {
                  void handleToggleLike();
                  void refresh();
                }}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <div>
            <h1 className="text-[22px] font-semibold text-[var(--ink-1)] tracking-[-0.02em]">
              Tài liệu đã thích
            </h1>
            <p className="text-[13px] text-[var(--ink-3)] mt-0.5 tabular-nums">
              {favorites.length} tài liệu đã lưu
            </p>
          </div>

          {favorites.length === 0 ? (
            <EmptyState
              icon={<Heart size={20} />}
              title="Chưa có tài liệu nào được lưu"
              description="Nhấn vào biểu tượng tim trên tài liệu để lưu lại và xem nhanh tại đây."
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

      {fileDetail ? (
        <DocumentViewerModal
          isOpen={isViewerOpen}
          onClose={() => setIsViewerOpen(false)}
          documentId={fileDetail.id}
          initialFile={fileDetail}
        />
      ) : null}
    </div>
  );
};
