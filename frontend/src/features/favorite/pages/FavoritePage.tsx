import { useState } from "react";
import { ArrowLeft, Heart, Download, FileText } from "lucide-react";
import { useFavorites } from "@/features/favorite/hooks/useFavorites";
import { useDocumentDetail } from "@/features/document/hooks/useDocumentDetail";
import { DocumentPreview } from "@/features/document/components/DocumentPreview";
import { DocumentSidebar } from "@/features/document/components/DocumentSidebar";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { classDocumentsAPI } from "@/features/document/api";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { EmptyState } from "@shared/components/ui/EmptyState";
import { LoadingView } from "@shared/components/ui/Skeleton";
import { formatDate, formatNumber, getExtLabel } from "@shared/utils/format";

export const FavoritePage = () => {
  const showToast = useToastStore((state) => state.showToast);
  const { favorites, isLoading: isListLoading } = useFavorites();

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
    return <LoadingView label="Đang tải tài liệu đã lưu…" />;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 animate-fade-in">
      {selectedFileId && fileDetail ? (
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSelectedFileId(null)}
              className="btn-ui btn-ui-ghost btn-ui-sm -ml-2"
            >
              <ArrowLeft size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>Quay lại</span>
            </button>
            <span className="h-4 w-px bg-[var(--rule)]" aria-hidden="true" />
            <h1 className="text-[16px] font-semibold text-[var(--ink-1)] truncate">
              {fileDetail.name}
            </h1>
          </div>

          {isDetailLoading ? (
            <LoadingView label="Đang tải chi tiết tài liệu…" />
          ) : (
            <div className="flex flex-col lg:flex-row gap-6">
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
        <div className="space-y-6">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h1 className="text-[24px] font-semibold text-[var(--ink-1)] tracking-[-0.025em]">
                Tài liệu đã lưu
              </h1>
              <p className="text-[13.5px] text-[var(--ink-2)] mt-1">
                Các tài liệu bạn đã đánh dấu để truy cập nhanh.
              </p>
            </div>
            {favorites.length > 0 ? (
              <span className="text-[12.5px] text-[var(--ink-3)] tabular-nums shrink-0">
                {favorites.length} tài liệu
              </span>
            ) : null}
          </div>

          {favorites.length === 0 ? (
            <EmptyState
              icon={<Heart size={20} strokeWidth={1.75} />}
              title="Chưa có tài liệu nào được lưu"
              description="Đánh dấu yêu thích các giáo trình hoặc đề thi quan trọng để xem lại tại đây."
            />
          ) : (
            <div className="surface-card divide-y divide-[var(--rule)] overflow-hidden">
              {favorites.map((file) => (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => setSelectedFileId(file.id)}
                  className="group w-full text-left px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[var(--bg-surface-2)]/70 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <span
                      aria-hidden="true"
                      className="w-9 h-9 rounded-[9px] bg-[var(--bg-surface-2)] border border-[var(--rule)] text-[var(--ink-2)] flex items-center justify-center shrink-0"
                    >
                      <FileText size={16} strokeWidth={1.7} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-[14px] font-medium text-[var(--ink-1)] group-hover:text-[var(--accent-text)] truncate transition-colors">
                        {file.name}
                      </h2>
                      <div className="flex items-center gap-2 text-[12px] text-[var(--ink-3)] mt-0.5 truncate">
                        <span className="truncate text-[var(--ink-2)]">
                          {file.uploader}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="shrink-0 tabular-nums">
                          {formatDate(file.uploadDate)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <span className="hidden sm:inline-flex items-center h-5 px-2 rounded-[6px] bg-[var(--bg-surface-2)] border border-[var(--rule)] font-mono text-[11px] font-medium text-[var(--ink-2)]">
                      {getExtLabel(file.fileExtension)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[12.5px] text-[var(--ink-2)] tabular-nums w-12 justify-end">
                      <Download size={13} className="text-[var(--ink-3)]" aria-hidden="true" />
                      {formatNumber(file.downloads)}
                    </span>
                    <Heart
                      size={15}
                      className="text-[var(--red-text)] fill-current shrink-0"
                      aria-label="Đã lưu"
                    />
                  </div>
                </button>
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
