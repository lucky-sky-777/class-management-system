import React, { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Heart,
  Share2,
  Check,
  Download,
  MessageSquareText,
  Loader2,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { useParams } from "react-router-dom";
import type { FileItem } from "@/features/document/types";
import { DocumentAIChatSidebar } from "@/features/document/components/DocumentAIChatSidebar";
import { classDocumentsAPI } from "@/features/document/api";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";
import { DocumentContentViewer } from "@/features/document/components/DocumentContentViewer";
import { Badge } from "@shared/components/ui/Badge";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import {
  isOfficeExtension,
  normalizeExtension,
  type OfficeViewerEngine,
  type OfficeViewerReadyInfo,
} from "@/features/document/utils/documentPreviewUtils";

interface DocumentViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentId: string | number | null;
  initialFile?: Partial<FileItem> | null;
  onSelectDocument?: (documentId: number | string) => void;
}

type FileItemWithOptionalTitle = FileItem & { title?: string };

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({
  isOpen,
  onClose,
  documentId,
  initialFile,
}) => {
  const { classId } = useParams();
  const showToast = useToastStore((state) => state.showToast);

  const modalKey = isOpen && documentId ? String(documentId) : "";

  const [loadedMeta, setLoadedMeta] = useState<{
    key: string;
    data: FileItem;
  } | null>(null);
  const [isAIOpen, setIsAIOpen] = useState(false);

  const [engineState, setEngineState] = useState<{
    key: string;
    value: OfficeViewerEngine;
  }>({ key: "", value: "office" });
  const [reloadToken, setReloadToken] = useState<number>(0);
  const [viewerReadyState, setViewerReadyState] = useState<{
    key: string;
    info: OfficeViewerReadyInfo | null;
  }>({ key: "", info: null });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialFileRef = useRef(initialFile);

  useEffect(() => {
    initialFileRef.current = initialFile;
  }, [initialFile]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen || !documentId || !modalKey) return;

    let isCancelled = false;
    const currentInitial = initialFileRef.current;

    const hasMatchingInitial =
      String(currentInitial?.id) === String(documentId) &&
      Boolean(currentInitial?.name) &&
      currentInitial?.name !== "Đang tải thông tin tài liệu..." &&
      currentInitial?.name !== "Đang tải tài liệu...";

    const baseData: FileItem = {
      id: documentId,
      name: hasMatchingInitial
        ? currentInitial!.name!
        : "Đang tải thông tin tài liệu...",
      size: currentInitial?.size || "--",
      uploader: currentInitial?.uploader || "Thành viên",
      uploadDate: currentInitial?.uploadDate || "",
      fileExtension: currentInitial?.fileExtension || "",
      downloads: currentInitial?.downloads || 0,
      likes: currentInitial?.likes || 0,
      isLiked: currentInitial?.isLiked || false,
    };

    classDocumentsAPI
      .getFileDetail(documentId, baseData)
      .then((detail) => {
        if (!isCancelled) setLoadedMeta({ key: modalKey, data: detail });
      })
      .catch(() => {
        if (!isCancelled) setLoadedMeta({ key: modalKey, data: baseData });
      });

    return () => {
      isCancelled = true;
    };
  }, [isOpen, documentId, modalKey]);

  const isMetadataReady = Boolean(modalKey && loadedMeta?.key === modalKey);
  const fileData: FileItem | null =
    loadedMeta?.key === modalKey ? loadedMeta.data : null;

  const officeEngine: OfficeViewerEngine =
    engineState.key === modalKey ? engineState.value : "office";
  const viewerReadyInfo =
    viewerReadyState.key === modalKey ? viewerReadyState.info : null;
  const copiedLink = Boolean(modalKey && copiedKey === modalKey);

  const handleDownload = async () => {
    if (!documentId) return;
    const downloadName = fileData?.name || `document-${documentId}`;
    try {
      const blob = await classDocumentsAPI.downloadFile(documentId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = downloadName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      showToast("Không thể tải tài liệu về máy.", ToastType.ERROR);
    }
  };

  const handleToggleLike = async () => {
    if (!documentId || !fileData) return;
    const prevLiked = fileData.isLiked;
    setLoadedMeta((prev) =>
      prev && prev.key === modalKey
        ? { ...prev, data: { ...prev.data, isLiked: !prevLiked } }
        : prev,
    );

    try {
      await classDocumentsAPI.toggleBookmark(documentId);
    } catch {
      setLoadedMeta((prev) =>
        prev && prev.key === modalKey
          ? { ...prev, data: { ...prev.data, isLiked: prevLiked } }
          : prev,
      );
      showToast("Không thể cập nhật trạng thái yêu thích.", ToastType.ERROR);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href);
      setCopiedKey(modalKey);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      showToast("Không thể sao chép liên kết.", ToastType.ERROR);
    }
  };

  if (!isOpen || !documentId) return null;

  const headerFile: Partial<FileItemWithOptionalTitle> | null =
    fileData ??
    (String(initialFile?.id) === String(documentId)
      ? (initialFile ?? null)
      : null);

  const displayTitle =
    (headerFile as FileItemWithOptionalTitle | null)?.title ||
    headerFile?.name ||
    "Đang tải tài liệu...";
  const ext = normalizeExtension(headerFile?.fileExtension);
  const isOffice = isOfficeExtension(ext);

  return (
    <div
      className="fixed inset-0 z-modal bg-[var(--bg-paper)] flex flex-col animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={displayTitle}
    >
      <header className="h-[56px] shrink-0 lg-glass-bar border-b border-[var(--rule)] flex items-center justify-between px-3 sm:px-4 gap-3 relative z-nav">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trình xem tài liệu"
            title="Đóng (Esc)"
            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors shrink-0"
          >
            <ArrowLeft size={18} strokeWidth={1.75} />
          </button>

          <div className="hidden sm:flex shrink-0">
            <DocumentIcon
              extension={ext}
              size={18}
              className="p-1.5 rounded-[8px] border border-[var(--rule)] bg-[var(--bg-surface)]"
            />
          </div>

          {ext ? (
            <div className="hidden md:block shrink-0">
              <Badge tone="neutral">{ext.toUpperCase()}</Badge>
            </div>
          ) : null}

          <div className="flex flex-col min-w-0">
            <h2
              className="text-[var(--ink-1)] text-[14px] font-semibold truncate max-w-[160px] sm:max-w-[280px] lg:max-w-[440px]"
              title={displayTitle}
            >
              {displayTitle}
            </h2>
            <p className="text-[var(--ink-3)] text-[11px] truncate tabular-nums">
              {headerFile?.uploader || "--"}
              {headerFile?.uploadDate && headerFile.uploadDate !== "--" ? (
                <>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{headerFile.uploadDate}</span>
                </>
              ) : null}
              {headerFile?.size && headerFile.size !== "--" ? (
                <>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{headerFile.size}</span>
                </>
              ) : null}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {isOffice && isMetadataReady ? (
            <div className="hidden md:flex items-center gap-0.5 bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[8px] p-0.5">
              <button
                type="button"
                onClick={() => setEngineState({ key: modalKey, value: "office" })}
                className={`px-2.5 py-1 rounded-[6px] text-[12px] font-medium transition-colors ${
                  officeEngine === "office"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-1)] shadow-[var(--shadow-xs)]"
                    : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                }`}
                title="Trình xem Microsoft Office Online"
              >
                Office
              </button>
              <button
                type="button"
                onClick={() => setEngineState({ key: modalKey, value: "google" })}
                className={`px-2.5 py-1 rounded-[6px] text-[12px] font-medium transition-colors ${
                  officeEngine === "google"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-1)] shadow-[var(--shadow-xs)]"
                    : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                }`}
                title="Trình xem Google Docs Viewer"
              >
                Google
              </button>

              <button
                type="button"
                onClick={() => setReloadToken((n) => n + 1)}
                aria-label="Tải lại bản xem trước"
                title="Tải lại bản xem trước"
                className="w-7 h-7 rounded-[6px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface)] transition-colors"
              >
                <RefreshCw size={13} strokeWidth={1.75} />
              </button>

              {viewerReadyInfo?.externalUrl ? (
                <a
                  href={viewerReadyInfo.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Mở trong tab mới"
                  title="Mở trong tab mới"
                  className="w-7 h-7 rounded-[6px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface)] transition-colors"
                >
                  <ExternalLink size={13} strokeWidth={1.75} />
                </a>
              ) : null}
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleToggleLike}
            aria-label={fileData?.isLiked ? "Bỏ yêu thích" : "Yêu thích"}
            aria-pressed={Boolean(fileData?.isLiked)}
            title={fileData?.isLiked ? "Bỏ yêu thích" : "Yêu thích"}
            className={`hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-[8px] transition-colors hover:bg-[var(--bg-surface-2)] ${
              fileData?.isLiked
                ? "text-[var(--red-text)]"
                : "text-[var(--ink-2)] hover:text-[var(--ink-1)]"
            }`}
          >
            <Heart
              size={16}
              strokeWidth={1.75}
              className={fileData?.isLiked ? "fill-current" : ""}
            />
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            aria-label="Sao chép liên kết"
            title="Sao chép liên kết"
            className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-[8px] text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
          >
            {copiedLink ? (
              <Check size={16} strokeWidth={2} className="text-[var(--green-text)]" />
            ) : (
              <Share2 size={16} strokeWidth={1.75} />
            )}
          </button>

          <div className="w-px h-5 bg-[var(--rule)] hidden sm:block mx-0.5" aria-hidden="true" />

          <button
            type="button"
            onClick={() => setIsAIOpen(!isAIOpen)}
            aria-pressed={isAIOpen}
            className={`btn-ui btn-ui-sm ${
              isAIOpen ? "btn-ui-dark" : "btn-ui-secondary"
            }`}
          >
            <MessageSquareText size={14} strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden sm:inline">
              {isAIOpen ? "Đóng trợ lý" : "Hỏi đáp AI"}
            </span>
            <span className="inline sm:hidden">AI</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="btn-ui btn-ui-primary btn-ui-sm"
            aria-label="Tải xuống"
          >
            <Download size={14} strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden sm:inline">Tải xuống</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden bg-[var(--bg-surface-2)]">
        <div className="flex-1 flex justify-center items-center overflow-hidden p-2 sm:p-3">
          <div className="w-full h-full flex justify-center items-center relative">
            {!isMetadataReady ? (
              <div className="flex flex-col items-center gap-2.5 text-[var(--ink-3)]">
                <Loader2 className="animate-spin text-[var(--ink-3)]" size={26} aria-hidden="true" />
                <p className="text-[13px] font-medium">
                  Đang tải thông tin tài liệu...
                </p>
              </div>
            ) : (
              <DocumentContentViewer
                documentId={documentId}
                fileName={displayTitle}
                fileExtension={ext}
                mode="fullscreen"
                officeEngine={officeEngine}
                onOfficeEngineChange={(next) =>
                  setEngineState({ key: modalKey, value: next })
                }
                reloadToken={reloadToken}
                onViewerUrlReady={(info) =>
                  setViewerReadyState({ key: modalKey, info })
                }
                onDownload={handleDownload}
              />
            )}
          </div>
        </div>

        <DocumentAIChatSidebar
          isOpen={isAIOpen}
          onClose={() => setIsAIOpen(false)}
          file={fileData}
          classId={classId}
        />
      </div>
    </div>
  );
};
