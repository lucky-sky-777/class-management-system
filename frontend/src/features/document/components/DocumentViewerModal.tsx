// src/features/document/components/DocumentViewerModal.tsx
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

  // Đóng modal khi nhấn phím Escape giống Zalo Web
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // 1. Lấy metadata chính xác trước khi mount DocumentContentViewer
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

  // 2. Xử lý Tải xuống chỉ khi người dùng chủ động bấm nút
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
    } catch (err) {
      console.error("Lỗi tải xuống tài liệu:", err);
      alert("Không thể tải tài liệu về máy.");
    }
  };

  // 3. Xử lý Yêu thích (Bookmark)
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
    } catch (err) {
      setLoadedMeta((prev) =>
        prev && prev.key === modalKey
          ? { ...prev, data: { ...prev.data, isLiked: prevLiked } }
          : prev,
      );
      console.error("Lỗi yêu thích tài liệu:", err);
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
    <div className="fixed inset-0 z-[100] bg-[var(--bg-surface)] flex flex-col animate-in fade-in zoom-in-95 duration-200">
      {/* HEADER */}
      <header className="h-[60px] shrink-0 bg-[var(--bg-surface)] border-b border-[var(--rule)] flex items-center justify-between px-3 sm:px-5 gap-3 relative z-[103]">
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="text-[var(--ink-3)] hover:text-[var(--ink-1)] transition-colors p-1.5 rounded-full hover:bg-[var(--bg-surface-2)] shrink-0"
            title="Đóng (Esc)"
          >
            <ArrowLeft size={22} />
          </button>

          <div className="hidden sm:flex shrink-0">
            <DocumentIcon
              extension={ext}
              size={20}
              className="p-1.5 rounded-lg border border-[var(--rule)]"
            />
          </div>

          {ext && (
            <div
              className={`hidden md:block px-2 py-0.5 border rounded text-[10px] font-bold uppercase tracking-wider shrink-0 ${getFileBadgeStyle(ext)}`}
            >
              {ext}
            </div>
          )}

          <div className="flex flex-col min-w-0">
            <h2
              className="text-[var(--ink-1)] text-sm sm:text-base font-semibold truncate max-w-[180px] sm:max-w-[320px] lg:max-w-[460px]"
              title={displayTitle}
            >
              {displayTitle}
            </h2>
            <p className="text-[var(--ink-3)] text-[11px] sm:text-xs truncate mt-0.5">
              Đăng bởi: {headerFile?.uploader || "--"}
              {headerFile?.uploadDate && headerFile.uploadDate !== "--" && (
                <>
                  <span className="mx-1.5 text-[var(--rule-lg)]">•</span>
                  <span>{headerFile.uploadDate}</span>
                </>
              )}
              {headerFile?.size && headerFile.size !== "--" && (
                <>
                  <span className="mx-1.5 text-[var(--rule-lg)]">•</span>
                  <span>{headerFile.size}</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Header Right */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Office Online / Google Viewer Switcher (Zalo style) */}
          {isOffice && isMetadataReady && (
            <div className="hidden md:flex items-center gap-1.5 bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-xl p-1">
              <button
                type="button"
                onClick={() =>
                  setEngineState({ key: modalKey, value: "office" })
                }
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  officeEngine === "office"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-1)] shadow-sm"
                    : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                }`}
                title="Trình xem Microsoft Office Online"
              >
                Office Online
              </button>
              <button
                type="button"
                onClick={() =>
                  setEngineState({ key: modalKey, value: "google" })
                }
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  officeEngine === "google"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-1)] shadow-sm"
                    : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                }`}
                title="Trình xem Google Docs Viewer"
              >
                Google Viewer
              </button>

              <button
                type="button"
                onClick={() => setReloadToken((n) => n + 1)}
                className="p-1.5 rounded-lg text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface)] transition-colors"
                title="Tải lại bản xem trước"
              >
                <RefreshCw size={14} />
              </button>

              {viewerReadyInfo?.externalUrl && (
                <a
                  href={viewerReadyInfo.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface)] transition-colors"
                  title="Mở trong tab mới"
                >
                  <ExternalLink size={14} />
                </a>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleToggleLike}
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm transition-colors hover:bg-[var(--bg-surface-2)] ${
              fileData?.isLiked
                ? "text-[var(--red)]"
                : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
            }`}
            title={fileData?.isLiked ? "Bỏ yêu thích" : "Yêu thích"}
          >
            <Heart
              size={17}
              className={fileData?.isLiked ? "fill-[var(--red)]" : ""}
            />
            <span className="hidden xl:inline">Yêu thích</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
            title="Sao chép liên kết"
          >
            {copiedLink ? (
              <>
                <Check size={17} className="text-emerald-500" />
                <span className="hidden xl:inline text-emerald-600 font-medium">
                  Đã sao chép
                </span>
              </>
            ) : (
              <>
                <Share2 size={17} />
                <span className="hidden xl:inline">Chia sẻ</span>
              </>
            )}
          </button>

          <div className="w-px h-6 bg-[var(--rule-lg)] hidden sm:block" />

          <button
            type="button"
            onClick={() => setIsAIOpen(!isAIOpen)}
            className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-[var(--r-md)] text-sm font-semibold transition-all active:scale-95 border ${
              isAIOpen
                ? "bg-[var(--violet-fill)] text-[var(--violet)] border-[var(--violet)] shadow-inner"
                : "bg-gradient-to-r from-[var(--violet)] to-[var(--primary)] hover:opacity-90 text-white border-[var(--violet-border)] shadow-[var(--shadow-sm)]"
            }`}
          >
            <Sparkles size={16} />
            <span className="hidden sm:inline">
              {isAIOpen ? "Đóng AI" : "Hỏi đáp AI"}
            </span>
            <span className="inline sm:hidden">AI</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white rounded-[var(--r-md)] text-sm font-semibold transition-colors shadow-[var(--shadow-sm)] active:scale-95"
          >
            <Download size={16} />
            <span className="hidden sm:inline">Tải xuống</span>
          </button>
        </div>
      </header>

      {/* BODY - Edge-to-edge Zalo-style canvas */}
      <div className="flex-1 flex overflow-hidden bg-[var(--bg-surface-2)]">
        <div className="flex-1 flex justify-center items-center overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] p-2 sm:p-3">
          <div className="w-full h-full flex justify-center items-center relative">
            {!isMetadataReady ? (
              <div className="flex flex-col items-center gap-3 text-[var(--ink-3)]">
                <Loader2
                  className="animate-spin text-[var(--primary)]"
                  size={36}
                />
                <p className="text-sm font-medium">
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

        {/* AI Sidebar */}
        <div
          className={`h-full bg-[var(--bg-surface)] border-l border-[var(--rule)] transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] shadow-[-8px_0_24px_rgba(0,0,0,0.05)] ${
            isAIOpen
              ? "w-[100%] lg:w-[480px] opacity-100"
              : "w-0 opacity-0 overflow-hidden"
          }`}
        >
          <div className="w-[100vw] lg:w-[480px] h-full flex flex-col relative">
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
