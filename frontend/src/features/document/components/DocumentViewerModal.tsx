import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  Heart,
  Share2,
  Download,
  Sparkles,
  Loader2,
  FileText,
} from "lucide-react";
import { useParams } from "react-router-dom";
import type { FileItem } from "@/features/document/types";
import { DocumentAIChatSidebar } from "@/features/document/components/DocumentAIChatSidebar";
import { classDocumentsAPI } from "@/features/document/api";
import { Button } from "@shared/components/Button";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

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

  const [activeDocId, setActiveDocId] = useState<string | number | null>(
    documentId,
  );
  const [fileData, setFileData] = useState<FileItem | null>(null);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setActiveDocId(documentId);
  }, [documentId, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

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
          : "Đang tải thông tin tài liệu…",
      size: initialFile?.size || "—",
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

        const resolvedExt =
          detail.fileExtension?.toLowerCase().replace(".", "") || "";

        if (!PREVIEWABLE_EXTS.includes(resolvedExt)) {
          setIsLoading(false);
          return;
        }

        const blob = await classDocumentsAPI.getFileBlob(activeDocId);
        if (isCancelled) return;

        if (blob.type.includes("json")) {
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
        const msg =
          err instanceof Error
            ? err.message
            : "Không thể đọc nội dung tài liệu này.";
        setError(msg);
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

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Đã sao chép liên kết tài liệu!", ToastType.SUCCESS);
    } catch {
      showToast("Không thể sao chép liên kết.", ToastType.ERROR);
    }
  };

  if (!isOpen || !activeDocId) return null;

  const displayTitle =
    (fileData as any)?.title || fileData?.name || "Đang tải tài liệu…";
  const ext = fileData?.fileExtension?.toLowerCase().replace(".", "") || "";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={displayTitle}
      className="fixed inset-0 z-[500] bg-[var(--bg-surface)] flex flex-col animate-fade-in"
    >
      {/* Header */}
      <header className="h-14 shrink-0 bg-[var(--bg-surface)] border-b border-[var(--rule)] flex items-center justify-between px-3 sm:px-6 relative z-[503]">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trình xem tài liệu"
            className="p-2 text-[var(--ink-2)] hover:text-[var(--ink-1)] transition-colors rounded-[var(--r-md)] hover:bg-[var(--bg-surface-2)] min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0"
            title="Đóng"
          >
            <ArrowLeft size={20} />
          </button>

          {ext && (
            <span className="hidden sm:inline-flex pill pill-red font-mono text-[11px] uppercase py-0.5 px-2">
              {ext}
            </span>
          )}

          <div className="flex flex-col min-w-0 flex-1">
            <h2
              className="text-[var(--ink-1)] text-sm sm:text-base font-semibold truncate"
              title={displayTitle}
            >
              {displayTitle}
            </h2>
            <p className="text-[var(--ink-3)] text-xs truncate tabular-nums">
              {fileData?.uploader || "—"}
              {fileData?.uploadDate && (
                <>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  {fileData.uploadDate}
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleLike}
            aria-label={fileData?.isLiked ? "Bỏ yêu thích" : "Yêu thích"}
            aria-pressed={Boolean(fileData?.isLiked)}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--r-md)] text-sm font-medium transition-colors ${
              fileData?.isLiked
                ? "text-[var(--red)] bg-[var(--red-fill)]"
                : "text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]"
            }`}
          >
            <Heart
              size={16}
              className={fileData?.isLiked ? "fill-current" : ""}
              aria-hidden="true"
            />
            <span>Yêu thích</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label="Sao chép liên kết tài liệu"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--r-md)] text-sm font-medium text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
            title="Sao chép liên kết"
          >
            <Share2 size={16} aria-hidden="true" />
            <span>Chia sẻ</span>
          </button>

          <div className="w-px h-5 bg-[var(--rule)] hidden sm:block mx-1" aria-hidden="true" />

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsAIOpen((prev) => !prev)}
            leftIcon={<Sparkles size={15} className="text-[var(--teal)]" />}
            className={
              isAIOpen
                ? "border-[var(--teal)] bg-[var(--teal-fill)] text-[var(--teal-text)]"
                : "border-[var(--teal-border)] bg-[var(--teal-fill)] text-[var(--teal-text)]"
            }
          >
            <span className="hidden sm:inline">
              {isAIOpen ? "Đóng AI" : "Hỏi đáp AI"}
            </span>
            <span className="inline sm:hidden">AI</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handleDownload}
            leftIcon={<Download size={15} />}
          >
            <span className="hidden sm:inline">Tải xuống</span>
          </Button>
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 flex overflow-hidden bg-[var(--bg-paper)] min-h-0">
        <div className="flex-1 flex justify-center items-center overflow-hidden p-3 sm:p-6 min-w-0">
          <div className="w-full h-full max-w-5xl flex justify-center items-center relative">
            {isLoading ? (
              <div className="flex flex-col items-center gap-3 text-[var(--ink-3)]">
                <Loader2
                  className="animate-spin text-[var(--primary)]"
                  size={32}
                />
                <p className="text-sm font-medium">
                  Đang nạp dữ liệu tài liệu…
                </p>
              </div>
            ) : error ? (
              <div className="text-center text-[var(--ink-2)] p-8 bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] shadow-[var(--shadow-sm)] max-w-md">
                <FileText
                  size={40}
                  className="mx-auto mb-3 text-[var(--red)]"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium text-[var(--red-text)]">
                  {error}
                </p>
              </div>
            ) : blobUrl && ext === "pdf" ? (
              <iframe
                key={`pdf-${activeDocId}`}
                src={blobUrl}
                className="w-full h-full bg-white shadow-[var(--shadow-md)] rounded-[var(--r-lg)] border border-[var(--rule)]"
                title={displayTitle}
              />
            ) : blobUrl && ["png", "jpg", "jpeg", "webp"].includes(ext) ? (
              <div className="w-full h-full flex justify-center items-center">
                <img
                  key={`img-${activeDocId}`}
                  src={blobUrl}
                  alt={displayTitle}
                  className="max-h-full max-w-full object-contain rounded-[var(--r-lg)] shadow-[var(--shadow-md)]"
                />
              </div>
            ) : (
              <div className="text-center p-8 bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] text-[var(--ink-2)] max-w-md shadow-[var(--shadow-sm)]">
                <FileText
                  size={40}
                  className="mx-auto mb-3 text-[var(--ink-3)]"
                  aria-hidden="true"
                />
                <h3 className="font-serif font-semibold text-[var(--ink-1)] mb-2 text-lg">
                  Định dạng {ext ? ext.toUpperCase() : "này"} không hỗ trợ xem
                  trực tiếp
                </h3>
                <p className="text-sm text-[var(--ink-3)] mb-6">
                  Vui lòng tải tài liệu về thiết bị để xem nội dung hoặc sử dụng
                  tính năng Hỏi đáp AI ở góc trên.
                </p>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleDownload}
                  leftIcon={<Download size={17} />}
                >
                  Tải file về máy
                </Button>
              </div>
            )}
          </div>
        </div>

        <DocumentAIChatSidebar
          isOpen={isAIOpen}
          onClose={() => setIsAIOpen(false)}
          file={fileData}
          classId={classId}
          topOffsetClass="top-14"
        />
      </div>
    </div>
  );
};
