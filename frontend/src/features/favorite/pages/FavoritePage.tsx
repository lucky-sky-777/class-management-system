import { useState } from "react";
import { Button, EmptyState, Icons, Skeleton, UICard, UISectionHeader } from "@/components/lg";
import { useFavorites } from "@/features/favorite/hooks/useFavorites";
import { useDocumentDetail } from "@/features/document/hooks/useDocumentDetail";
import { FilePreviewCard } from "@/features/document/components/FilePreviewCard";
import { DocumentPreview } from "@/features/document/components/DocumentPreview";
import { DocumentSidebar } from "@/features/document/components/DocumentSidebar";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { classDocumentsAPI } from "@/features/document/api";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

export const FavoritePage = () => {
  const showToast = useToastStore((state) => state.showToast);
  const { favorites, isLoading: isListLoading } = useFavorites();

  const [selectedFileId, setSelectedFileId] = useState<string | number | null>(null);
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
      showToast("Đã bắt đầu tải xuống tài liệu!", ToastType.SUCCESS);
    } catch (error) {
      console.error("Lỗi tải xuống tài liệu:", error);
      showToast("Không thể tải tài liệu về máy!", ToastType.ERROR);
    }
  };

  if (isListLoading) {
    return (
      <div className="grid grid-cols-1 gap-app-gap sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <UICard key={i} className="flex flex-col gap-3">
            <Skeleton className="size-10 rounded-ui-control" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </UICard>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-app-gap">
      {selectedFileId && fileDetail ? (
        <div className="flex flex-col gap-app-gap">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              size="ui"
              onClick={() => setSelectedFileId(null)}
            >
              <Icons.ArrowLeft size={16} />
              Quay lại danh sách
            </Button>
          </div>

          {isDetailLoading ? (
            <UICard className="flex items-center justify-center py-16">
              <div className="size-6 animate-spin rounded-pill border-2 border-hairline-strong border-t-accent-strong" />
            </UICard>
          ) : (
            <div className="flex flex-col gap-6 lg:flex-row">
              <DocumentPreview
                file={fileDetail}
                onOpenFullScreen={() => setIsViewerOpen(true)}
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
        <section>
          <UISectionHeader
            title="Tài liệu đã thích"
            description="Các tài liệu bạn đã lưu để xem lại nhanh"
            action={
              favorites.length > 0 ? (
                <span className="text-ui-subhead tabular-nums text-ink-2">
                  {favorites.length} mục
                </span>
              ) : undefined
            }
          />

          {favorites.length === 0 ? (
            <UICard>
              <EmptyState
                icon={<Icons.Heart size={22} />}
                title="Chưa có tài liệu yêu thích"
                body="Nhấn biểu tượng trái tim trên bất kỳ tài liệu nào để lưu tại đây."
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
        </section>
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
