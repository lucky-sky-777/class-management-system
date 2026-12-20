import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Badge, Button, Glass, Icons, UICard } from "@/components/lg";
import type { FileItem } from "@/features/document/types";
import { DocumentAIChatSidebar } from "@/features/document/components/DocumentAIChatSidebar";
import { classDocumentsAPI } from "@/features/document/api";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { cn } from "@/lib/cn";

interface DocumentViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentId: string | number | null;
  initialFile?: Partial<FileItem> | null;
  onSelectDocument?: (documentId: number | string) => void;
}

const PREVIEWABLE_EXTS = ["pdf", "png", "jpg", "jpeg", "webp"];

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({
  isOpen,
  onClose,
  documentId,
  initialFile,
}) => {
  const { classId } = useParams();
  const showToast = useToastStore((state) => state.showToast);

  const [activeDocId, setActiveDocId] = useState<string | number | null>(documentId);
  const [fileData, setFileData] = useState<FileItem | null>(null);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setActiveDocId(documentId);
  }, [documentId, isOpen]);

  useEffect(() => {
    if (!isOpen || !activeDocId) return;

    let url: string | null = null;
    let isCancelled = false;

    setIsLoading(true);
    setError(null);
    setBlobUrl(null);

    const baseData: FileItem = {
      id: activeDocId,
      name:
        String(initialFile?.id) === String(activeDocId) && initialFile?.name
          ? initialFile.name
          : "Đang tải thông tin tài liệu...",
      size: initialFile?.size || "--",
      uploader: initialFile?.uploader || "Thành viên hệ thống",
      uploadDate: initialFile?.uploadDate || "",
      fileExtension: initialFile?.fileExtension || "",
      downloads: initialFile?.downloads || 0,
      likes: initialFile?.likes || 0,
      isLiked: initialFile?.isLiked || false,
    };
    setFileData(baseData);

    const loadDocument = async () => {
      try {
        const detail = await classDocumentsAPI
          .getFileDetail(activeDocId, baseData)
          .catch(() => baseData);

        if (isCancelled) return;
        setFileData(detail);

        const resolvedExt = detail.fileExtension?.toLowerCase().replace(".", "") || "";

        if (!PREVIEWABLE_EXTS.includes(resolvedExt)) {
          setIsLoading(false);
          return;
        }

        const blob = await classDocumentsAPI.getFileBlob(activeDocId);
        if (isCancelled) return;

        if (blob.type.includes("application/json") || blob.type.includes("json")) {
          const errorText = await blob.text();
          console.error("Lỗi từ server:", errorText);
          throw new Error(
            "Không thể tải tài liệu. Tài liệu có thể đã bị xóa hoặc bạn không có quyền truy cập.",
          );
        }

        if (blob.size === 0) {
          throw new Error("Tài liệu trống (0 bytes).");
        }

        url = URL.createObjectURL(blob);
        setBlobUrl(url);
        setError(null);
        setIsLoading(false);
      } catch (err: unknown) {
        if (isCancelled) return;
        console.error("Lỗi khi nạp tài liệu:", err);
        setError(
          err instanceof Error ? err.message : "Không thể đọc nội dung tài liệu này.",
        );
        setBlobUrl(null);
        setIsLoading(false);
      }
    };

    loadDocument();

    return () => {
      isCancelled = true;
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [isOpen, activeDocId]);

  const handleDownload = async () => {
    if (!activeDocId) return;
    try {
      const blob = await classDocumentsAPI.downloadFile(activeDocId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileData?.name || `document-${activeDocId}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Lỗi tải xuống tài liệu:", err);
      showToast("Không thể tải tài liệu về máy.", ToastType.ERROR);
    }
  };

  const handleToggleLike = async () => {
    if (!activeDocId || !fileData) return;
    const prevLiked = fileData.isLiked;
    setFileData((prev) => (prev ? { ...prev, isLiked: !prevLiked } : prev));

    try {
      await classDocumentsAPI.toggleBookmark(activeDocId);
    } catch (err) {
      setFileData((prev) => (prev ? { ...prev, isLiked: prevLiked } : prev));
      console.error("Lỗi yêu thích tài liệu:", err);
    }
  };

  if (!isOpen || !activeDocId) return null;

  const displayTitle =
    (fileData as { title?: string } | null)?.title ||
    fileData?.name ||
    "Đang tải tài liệu...";
  const ext = fileData?.fileExtension?.toLowerCase().replace(".", "") || "";

  return (
    <div
      className="lg-root fixed inset-0 z-[100] flex flex-col bg-canvas-subtle text-ink" // lg-audit-ignore: layered beneath AI sidebar z-[102]
      data-density="product"
    >
      <Glass
        as="header"
        variant="thick"
        className="relative z-[103] flex h-[60px] shrink-0 items-center justify-between gap-3 border-b border-hairline px-app" // lg-audit-ignore: keeps viewer header above AI sidebar
      >
        <div className="flex min-w-0 items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon-ui"
            onClick={onClose}
            aria-label="Đóng"
          >
            <Icons.ArrowLeft size={18} />
          </Button>

          {ext && (
            <span className="max-sm:hidden">
              <Badge tone="neutral" dot={false}>
                {ext.toUpperCase()}
              </Badge>
            </span>
          )}

          <div className="min-w-0">
            <h2 className="truncate text-ui-headline text-ink" title={displayTitle}>
              {displayTitle}
            </h2>
            <p className="truncate text-ui-caption text-ink-2">
              {[fileData?.uploader || "—", fileData?.uploadDate || "—"].join(" · ")}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon-ui"
            onClick={handleToggleLike}
            aria-label={fileData?.isLiked ? "Bỏ yêu thích" : "Yêu thích"}
            className={cn(fileData?.isLiked && "text-danger-text")}
          >
            {fileData?.isLiked ? (
              <Icons.HeartFilled size={18} />
            ) : (
              <Icons.Heart size={18} />
            )}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon-ui"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href);
              showToast("Đã sao chép liên kết tài liệu.", ToastType.SUCCESS);
            }}
            aria-label="Sao chép liên kết"
            className="max-sm:hidden"
          >
            <Icons.Share size={18} />
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="ui"
            onClick={() => setIsAIOpen((prev) => !prev)}
          >
            <Icons.Chat size={16} />
            <span className="max-sm:hidden">{isAIOpen ? "Đóng AI" : "Hỏi đáp AI"}</span>
          </Button>

          <Button type="button" variant="accent" size="ui" onClick={handleDownload}>
            <Icons.Download size={16} />
            <span className="max-sm:hidden">Tải xuống</span>
          </Button>
        </div>
      </Glass>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-1 items-center justify-center overflow-hidden p-app">
          <div className="relative flex size-full max-w-wide items-center justify-center">
            {isLoading ? (
              <div className="flex flex-col items-center gap-3 text-ink-2">
                <div className="size-7 animate-spin rounded-pill border-2 border-hairline-strong border-t-accent-strong" />
                <p className="text-ui-callout">Đang nạp dữ liệu tài liệu...</p>
              </div>
            ) : error ? (
              <UICard className="flex max-w-md flex-col items-center gap-3 text-center">
                <Icons.Document size={36} className="text-danger-text" />
                <p className="text-ui-callout text-danger-text">{error}</p>
              </UICard>
            ) : blobUrl && ext === "pdf" ? (
              <iframe
                key={`pdf-${activeDocId}`}
                src={blobUrl}
                className="size-full rounded-ui-card border-0 bg-white shadow-elev-2"
                title={displayTitle}
              />
            ) : blobUrl && ["png", "jpg", "jpeg", "webp"].includes(ext) ? (
              <div className="flex size-full items-center justify-center">
                <img
                  key={`img-${activeDocId}`}
                  src={blobUrl}
                  alt={displayTitle}
                  className="max-h-full max-w-full rounded-ui-card object-contain shadow-elev-2"
                />
              </div>
            ) : (
              <UICard className="flex max-w-md flex-col items-center gap-3 p-8 text-center">
                <div className="grid size-12 place-items-center rounded-ui-card bg-surface-2 text-ink-2">
                  <Icons.Document size={24} />
                </div>
                <h3 className="text-ui-title-3 text-ink">
                  Định dạng {ext ? ext.toUpperCase() : "này"} không hỗ trợ xem trực tiếp
                </h3>
                <p className="text-ui-callout text-ink-2">
                  Vui lòng tải tài liệu về thiết bị để xem nội dung hoặc sử dụng tính năng
                  Hỏi đáp AI ở thanh công cụ.
                </p>
                <Button type="button" variant="accent" size="ui" onClick={handleDownload}>
                  <Icons.Download size={16} />
                  Tải file về máy
                </Button>
              </UICard>
            )}
          </div>
        </div>

        <div
          className={cn(
            "h-full transition-all duration-base ease-lg-out",
            isAIOpen
              ? "w-full opacity-100 lg:w-[480px]" // lg-audit-ignore: fixed 480px AI sidebar drawer
              : "w-0 overflow-hidden opacity-0",
          )}
        >
          <div className="relative flex h-full w-screen flex-col lg:w-[480px]">
            <DocumentAIChatSidebar
              isOpen={isAIOpen}
              onClose={() => setIsAIOpen(false)}
              file={fileData}
              classId={classId}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
