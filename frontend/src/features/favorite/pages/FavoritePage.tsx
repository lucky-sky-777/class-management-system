import { useState } from "react";
import { ArrowLeft, Heart } from "lucide-react";
import { useFavorites } from "@/features/favorite/hooks/useFavorites";
import { useDocumentDetail } from "@/features/document/hooks/useDocumentDetail";
import { classDocumentsAPI } from "@/features/document/api";
import { FilePreviewCard } from "@/features/document/components/FilePreviewCard";
import { DocumentPreview } from "@/features/document/components/DocumentPreview";
import { DocumentSidebar } from "@/features/document/components/DocumentSidebar";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { PageLoader } from "@shared/components/ui/PageLoader";
import { EmptyState } from "@shared/components/ui/EmptyState";
import { Button } from "@shared/components/Button";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

export const FavoritePage = () => {
  const { favorites, isLoading: isListLoading } = useFavorites();
  const [selectedFileId, setSelectedFileId] = useState<string | number | null>(
    null,
  );
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const showToast = useToastStore((state) => state.showToast);

  const selectedListFile =
    favorites.find((f) => String(f.id) === String(selectedFileId)) ?? null;

  const {
    fileDetail,
    isLoading: isDetailLoading,
    handleToggleLike,
    isTogglingLike,
  } = useDocumentDetail(selectedFileId, selectedListFile);

  const handleDownload = async () => {
    if (!fileDetail) return;
    try {
      const blob = await classDocumentsAPI.downloadFile(fileDetail.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileDetail.name || `document-${fileDetail.id}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Lỗi khi tải file:", err);
      showToast("Không thể tải tài liệu về máy.", ToastType.ERROR);
    }
  };

  if (isListLoading) {
    return <PageLoader label="Đang tải tài liệu yêu thích…" />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 min-h-full flex flex-col">
      {selectedFileId && fileDetail ? (
        <div className="animate-fade-up space-y-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedFileId(null)}
              leftIcon={<ArrowLeft size={16} />}
            >
              Quay lại danh sách
            </Button>
            <div className="h-4 w-px bg-[var(--rule)]" aria-hidden="true" />
            <h1 className="text-lg font-serif font-semibold text-[var(--ink-1)] truncate">
              Chi tiết tài liệu
            </h1>
          </div>

          {isDetailLoading ? (
            <PageLoader label="Đang tải chi tiết tài liệu…" minHeight="min-h-[280px]" />
          ) : (
            <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
              <DocumentPreview
                file={fileDetail}
                onOpenFullScreen={() => setIsViewerOpen(true)}
                onToggleLike={() => handleToggleLike(fileDetail.id)}
                isLiking={isTogglingLike}
              />
              <DocumentSidebar
                file={fileDetail}
                onDownload={handleDownload}
                onToggleLike={() => handleToggleLike(fileDetail.id)}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="animate-fade-in space-y-6">
          <div>
            <h1 className="text-2xl font-serif font-semibold text-[var(--ink-1)]">
              Tài liệu đã thích
            </h1>
            <p className="text-sm text-[var(--ink-2)] mt-1">
              Danh sách tài liệu bạn đã lưu để xem lại nhanh chóng
            </p>
          </div>

          {favorites.length === 0 ? (
            <EmptyState
              icon={<Heart className="w-5 h-5" />}
              title="Chưa có tài liệu yêu thích"
              description="Nhấn biểu tượng trái tim trên bất kỳ tài liệu nào để lưu vào đây."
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
