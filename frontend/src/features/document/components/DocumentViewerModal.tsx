import React, { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Heart,
  Share2,
  Check,
  Download,
  MessageSquare,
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
  isOfficeExtension,
  normalizeExtension,
  type OfficeViewerEngine,
  type OfficeViewerReadyInfo,
} from "@/features/document/utils/documentPreviewUtils";
import { Button } from "@shared/components/ui/Button";
import { Badge } from "@shared/components/ui/Badge";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

interface DocumentViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentId: string | number | null;
  initialFile?: Partial<FileItem> | null;
  onSelectDocument?: (documentId: number | string) => void;
}

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({
  isOpen,
  onClose,
  documentId,
  initialFile,
}) => {
  const { classId } = useParams();
  const showToast = useToastStore((s) => s.showToast);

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
  const [reloadToken, setReloadToken] = useState(0);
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
      Boolean(currentInitial?.name);

    const baseData: FileItem = {
      id: documentId,
      name: hasMatchingInitial
        ? currentInitial!.name!
        : "Đang tải thông tin tài liệu…",
      size: currentInitial?.size || "—",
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

  if (!isOpen || !documentId) return null;

  const isMetadataReady = Boolean(modalKey && loadedMeta?.key === modalKey);
  const fileData: FileItem | null =
    loadedMeta?.key === modalKey ? loadedMeta.data : null;
  const officeEngine: OfficeViewerEngine =
    engineState.key === modalKey ? engineState.value : "office";
  const viewerReadyInfo =
    viewerReadyState.key === modalKey ? viewerReadyState.info : null;
  const copiedLink = Boolean(modalKey && copiedKey === modalKey);

  const headerFile =
    fileData ??
    (String(initialFile?.id) === String(documentId) ? initialFile ?? null : null);
  const displayTitle = headerFile?.name || "Đang tải tài liệu…";
  const ext = normalizeExtension(headerFile?.fileExtension);
  const isOffice = isOfficeExtension(ext);

  const handleDownload = async () => {
    try {
      const blob = await classDocumentsAPI.downloadFile(documentId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileData?.name || `document-${documentId}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      showToast("Không thể tải tài liệu về máy.", ToastType.ERROR);
    }
  };

  const handleToggleLike = async () => {
    if (!fileData) return;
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={displayTitle}
      className="fixed inset-0 z-[60] bg-[var(--bg-surface)] flex flex-col animate-ui-fade"
    >
      <header className="h-[56px] shrink-0 bg-[var(--bg-surface)] border-b border-[var(--rule)] flex items-center justify-between px-3 sm:px-4 gap-3 relative z-[71]">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trình xem tài liệu"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors shrink-0"
          >
            <ArrowLeft size={19} aria-hidden="true" />
          </button>

          <span className="hidden sm:flex w-8 h-8 rounded-[8px] bg-[var(--bg-surface-2)] items-center justify-center shrink-0">
            <DocumentIcon extension={ext} size={18} />
          </span>

          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <h2
                className="text-[14px] font-semibold text-[var(--ink-1)] truncate max-w-[180px] sm:max-w-[340px] lg:max-w-[460px]"
                title={displayTitle}
              >
                {displayTitle}
              </h2>
              {ext ? (
                <Badge tone="neutral" className="hidden md:inline-flex uppercase">
                  {ext}
                </Badge>
              ) : null}
            </div>
            <p className="text-[12px] text-[var(--ink-3)] truncate">
              {headerFile?.uploader || "—"}
              {headerFile?.size && headerFile.size !== "—"
                ? ` · ${headerFile.size}`
                : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {isOffice && isMetadataReady ? (
            <div className="hidden md:flex items-center p-0.5 rounded-full bg-[var(--bg-surface-2)] border border-[var(--rule)]">
              <button
                type="button"
                onClick={() => setEngineState({ key: modalKey, value: "office" })}
                className={`h-7 px-2.5 rounded-full text-[12px] font-medium transition-colors ${
                  officeEngine === "office"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-1)] shadow-[var(--shadow-xs)]"
                    : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                }`}
              >
                Office
              </button>
              <button
                type="button"
                onClick={() => setEngineState({ key: modalKey, value: "google" })}
                className={`h-7 px-2.5 rounded-full text-[12px] font-medium transition-colors ${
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
                className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)]"
              >
                <RefreshCw size={13} aria-hidden="true" />
              </button>
              {viewerReadyInfo?.externalUrl ? (
                <a
                  href={viewerReadyInfo.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Mở trong tab mới"
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                >
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleToggleLike}
            aria-label={fileData?.isLiked ? "Bỏ yêu thích" : "Lưu yêu thích"}
            className={`hidden sm:flex w-8 h-8 rounded-full items-center justify-center transition-colors hover:bg-[var(--bg-surface-2)] ${
              fileData?.isLiked ? "text-[var(--red-text)]" : "text-[var(--ink-2)]"
            }`}
          >
            <Heart
              size={16}
              className={fileData?.isLiked ? "fill-current" : ""}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            aria-label="Sao chép liên kết"
            className="hidden sm:flex w-8 h-8 rounded-full items-center justify-center text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
          >
            {copiedLink ? (
              <Check size={16} className="text-[var(--green-text)]" aria-hidden="true" />
            ) : (
              <Share2 size={16} aria-hidden="true" />
            )}
          </button>

          <Button
            variant={isAIOpen ? "primary" : "secondary"}
            size="sm"
            onClick={() => setIsAIOpen((v) => !v)}
          >
            <MessageSquare size={14} aria-hidden="true" />
            <span className="hidden sm:inline">{isAIOpen ? "Đóng AI" : "Hỏi AI"}</span>
          </Button>

          <Button variant="accent" size="sm" onClick={handleDownload}>
            <Download size={14} aria-hidden="true" />
            <span className="hidden sm:inline">Tải xuống</span>
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden bg-[var(--bg-paper)]">
        <div
          className={`flex-1 flex justify-center items-center overflow-hidden p-2 sm:p-3 transition-[margin-right] duration-200 ease-[var(--ease-drawer)] ${
            isAIOpen ? "lg:mr-[440px]" : ""
          }`}
        >
          {!isMetadataReady ? (
            <div className="flex flex-col items-center gap-3 text-[var(--ink-3)]">
              <Loader2 className="animate-spin" size={24} aria-hidden="true" />
              <p className="text-[13px]">Đang tải tài liệu…</p>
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
