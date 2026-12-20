import React, { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Heart,
  Share2,
  Check,
  Download,
  Sparkles,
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
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import {
  getFileBadgeStyle,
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

  // Body scroll lock & Escape close (unless AI drawer handles it first)
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isAIOpen) setIsAIOpen(false);
        else onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isAIOpen, onClose]);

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
      !String(currentInitial?.name).startsWith("Đang tải");

    const baseData: FileItem = {
      id: documentId,
      name: hasMatchingInitial
        ? currentInitial!.name!
        : "Đang tải thông tin tài liệu…",
      size: currentInitial?.size || "--",
      uploader: currentInitial?.uploader || "Thành viên hệ thống",
      uploadDate: currentInitial?.uploadDate || "",
      fileExtension: currentInitial?.fileExtension || "",
      downloads: currentInitial?.downloads || 0,
      likes: currentInitial?.likes || 0,
      isLiked: currentInitial?.isLiked || false,
    };

    classDocumentsAPI
      .getFileDetail(documentId, baseData)
      .then((detail) => {
        if (isCancelled) return;
        setLoadedMeta({ key: modalKey, data: detail });
      })
      .catch(() => {
        if (isCancelled) return;
        setLoadedMeta({ key: modalKey, data: baseData });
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
      showToast("Đã bắt đầu tải xuống tài liệu.", ToastType.SUCCESS);
    } catch (err) {
      console.error("Lỗi tải xuống tài liệu:", err);
      showToast("Không thể tải tài liệu về máy.", ToastType.ERROR);
    }
  };

  const handleToggleLike = async () => {
    if (!documentId || !fileData) return;
    const prevLiked = fileData.isLiked;
    const prevCount = fileData.likes ?? 0;
    const nextCount = Math.max(0, prevCount + (prevLiked ? -1 : 1));
    setLoadedMeta((prev) =>
      prev && prev.key === modalKey
        ? { ...prev, data: { ...prev.data, isLiked: !prevLiked, likes: nextCount } }
        : prev,
    );

    try {
      await classDocumentsAPI.toggleBookmark(documentId);
    } catch (err) {
      setLoadedMeta((prev) =>
        prev && prev.key === modalKey
          ? { ...prev, data: { ...prev.data, isLiked: prevLiked, likes: prevCount } }
          : prev,
      );
      console.error("Lỗi yêu thích tài liệu:", err);
      showToast("Không thể cập nhật yêu thích.", ToastType.ERROR);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href);
      setCopiedKey(modalKey);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedKey(null), 2000);
    } catch (err) {
      console.error("Lỗi sao chép liên kết:", err);
    }
  };

  if (!isOpen || !documentId) return null;

  const headerFile: Partial<FileItemWithOptionalTitle> | null =
    fileData ??
    (String(initialFile?.id) === String(documentId) ? (initialFile ?? null) : null);

  const displayTitle =
    (headerFile as FileItemWithOptionalTitle | null)?.title ||
    headerFile?.name ||
    "Đang tải tài liệu…";
  const ext = normalizeExtension(headerFile?.fileExtension);
  const isOffice = isOfficeExtension(ext);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Xem tài liệu ${displayTitle}`}
      className="modal-surface fixed inset-0 z-[500] bg-[var(--bg-surface)] flex flex-col overscroll-contain"
    >
      {/* Header (56px consistent with app Header) */}
      <header className="h-14 shrink-0 bg-[var(--bg-surface)] border-b border-[var(--rule)] flex items-center justify-between px-3 sm:px-4 gap-2 relative z-[520]">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trình xem tài liệu"
            title="Đóng (Esc)"
            className="h-9 w-9 inline-flex items-center justify-center rounded-[var(--r-md)] text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-[background-color,color] duration-140 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            <ArrowLeft size={20} aria-hidden="true" />
          </button>

          <div className="hidden sm:flex shrink-0">
            <DocumentIcon
              extension={ext}
              size={18}
              className="p-1.5 rounded-[var(--r-sm)] border border-[var(--rule)]"
            />
          </div>

          {ext && (
            <span
              className={`hidden md:inline-flex px-2 py-0.5 border rounded-[var(--r-xs)] text-[10px] font-bold uppercase tracking-wider shrink-0 ${getFileBadgeStyle(ext)}`}
            >
              {ext}
            </span>
          )}

          <div className="min-w-0 flex-1">
            <h2
              className="text-[var(--ink-1)] text-sm sm:text-base font-semibold truncate"
              title={displayTitle}
            >
              {displayTitle}
            </h2>
            <p className="hidden sm:block text-[var(--ink-3)] text-xs truncate">
              {headerFile?.uploader || "--"}
              {headerFile?.uploadDate && headerFile.uploadDate !== "--" && (
                <>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="tabular-nums">{headerFile.uploadDate}</span>
                </>
              )}
              {headerFile?.size && headerFile.size !== "--" && (
                <>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="tabular-nums">{headerFile.size}</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {isOffice && isMetadataReady && (
            <div className="hidden lg:flex items-center gap-1 bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-md)] p-0.5">
              <button
                type="button"
                aria-pressed={officeEngine === "office"}
                onClick={() => setEngineState({ key: modalKey, value: "office" })}
                className={`px-2 py-1 rounded-[var(--r-sm)] text-xs font-semibold transition-[background-color,color] duration-140 ${
                  officeEngine === "office"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-1)] shadow-[var(--shadow-xs)]"
                    : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                }`}
              >
                Office
              </button>
              <button
                type="button"
                aria-pressed={officeEngine === "google"}
                onClick={() => setEngineState({ key: modalKey, value: "google" })}
                className={`px-2 py-1 rounded-[var(--r-sm)] text-xs font-semibold transition-[background-color,color] duration-140 ${
                  officeEngine === "google"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-1)] shadow-[var(--shadow-xs)]"
                    : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                }`}
              >
                Google
              </button>
              <button
                type="button"
                onClick={() => setReloadToken((n) => n + 1)}
                aria-label="Tải lại bản xem trước"
                title="Tải lại bản xem trước"
                className="p-1.5 rounded-[var(--r-sm)] text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface)] transition-[background-color,color] duration-140"
              >
                <RefreshCw size={13} aria-hidden="true" />
              </button>
              {viewerReadyInfo?.externalUrl && (
                <a
                  href={viewerReadyInfo.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Mở trong tab mới"
                  title="Mở trong tab mới"
                  className="p-1.5 rounded-[var(--r-sm)] text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface)] transition-[background-color,color] duration-140"
                >
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleToggleLike}
            aria-pressed={Boolean(fileData?.isLiked)}
            aria-label={fileData?.isLiked ? "Bỏ yêu thích" : "Yêu thích"}
            title={fileData?.isLiked ? "Bỏ yêu thích" : "Yêu thích"}
            className={`h-9 w-9 inline-flex items-center justify-center rounded-[var(--r-md)] transition-[background-color,color] duration-140 hover:bg-[var(--bg-surface-2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
              fileData?.isLiked ? "text-rose-500" : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
            }`}
          >
            <Heart
              size={18}
              className={fileData?.isLiked ? "fill-current" : ""}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            aria-label="Sao chép liên kết tài liệu"
            title="Sao chép liên kết"
            className="h-9 w-9 hidden xs:inline-flex items-center justify-center rounded-[var(--r-md)] text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-[background-color,color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            {copiedLink ? (
              <Check size={17} className="text-[var(--green)]" aria-hidden="true" />
            ) : (
              <Share2 size={17} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsAIOpen((prev) => !prev)}
            aria-pressed={isAIOpen}
            className={[
              "inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--r-md)] text-xs sm:text-sm font-semibold border transition-[background-color,border-color,color,transform] duration-140 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
              isAIOpen
                ? "bg-[var(--primary-fill)] text-[var(--primary-text)] border-[var(--primary)]"
                : "bg-[var(--bg-surface-2)] text-[var(--ink-1)] border-[var(--rule-md)] hover:border-[var(--primary)] hover:text-[var(--primary)]",
            ].join(" ")}
          >
            <Sparkles size={15} aria-hidden="true" />
            <span className="hidden sm:inline">{isAIOpen ? "Đóng AI" : "Hỏi AI"}</span>
            <span className="sm:hidden">AI</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            aria-label="Tải xuống tài liệu"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--r-md)] bg-[var(--primary-solid)] hover:bg-[var(--primary-solid-hover)] text-white text-xs sm:text-sm font-semibold transition-[background-color,transform] duration-140 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            <Download size={15} aria-hidden="true" />
            <span className="hidden sm:inline">Tải xuống</span>
          </button>
        </div>
      </header>

      {/* Mobile Office Engine Switcher Bar */}
      {isOffice && isMetadataReady && (
        <div className="lg:hidden flex items-center justify-between gap-2 px-3 py-1.5 border-b border-[var(--rule)] bg-[var(--bg-surface-2)] shrink-0">
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-pressed={officeEngine === "office"}
              onClick={() => setEngineState({ key: modalKey, value: "office" })}
              className={`px-2.5 py-1 rounded-[var(--r-sm)] text-xs font-semibold ${
                officeEngine === "office"
                  ? "bg-[var(--bg-surface)] text-[var(--primary)] shadow-[var(--shadow-xs)]"
                  : "text-[var(--ink-3)]"
              }`}
            >
              Office Online
            </button>
            <button
              type="button"
              aria-pressed={officeEngine === "google"}
              onClick={() => setEngineState({ key: modalKey, value: "google" })}
              className={`px-2.5 py-1 rounded-[var(--r-sm)] text-xs font-semibold ${
                officeEngine === "google"
                  ? "bg-[var(--bg-surface)] text-[var(--primary)] shadow-[var(--shadow-xs)]"
                  : "text-[var(--ink-3)]"
              }`}
            >
              Google Viewer
            </button>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setReloadToken((n) => n + 1)}
              aria-label="Tải lại bản xem trước"
              className="p-1.5 rounded-[var(--r-sm)] text-[var(--ink-2)]"
            >
              <RefreshCw size={14} aria-hidden="true" />
            </button>
            {viewerReadyInfo?.externalUrl && (
              <a
                href={viewerReadyInfo.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Mở trong tab mới"
                className="p-1.5 rounded-[var(--r-sm)] text-[var(--ink-2)]"
              >
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Main Viewer Canvas */}
      <div
        className={[
          "flex-1 min-h-0 flex justify-center items-center overflow-hidden bg-[var(--bg-surface-2)] p-2 sm:p-3",
          isAIOpen ? "xl:mr-[440px]" : "",
        ].join(" ")}
      >
        <div className="w-full h-full flex justify-center items-center relative">
          {!isMetadataReady ? (
            <div role="status" className="flex flex-col items-center gap-3 text-[var(--ink-3)]">
              <Loader2 className="animate-spin text-[var(--primary)]" size={32} aria-hidden="true" />
              <p className="text-sm font-medium">Đang tải thông tin tài liệu…</p>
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

      {/* Fixed AI Drawer (single layer, no conflicting flex wrapper width animation) */}
      <DocumentAIChatSidebar
        isOpen={isAIOpen}
        onClose={() => setIsAIOpen(false)}
        file={fileData}
        classId={classId}
      />
    </div>
  );
};
