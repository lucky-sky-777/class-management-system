import React, { useState, useEffect, useRef } from "react";
import { Icons, DocumentIcon } from "@shared/components/icons";
import { cn } from "@/lib/cn";
import { useParams } from "react-router-dom";
import type { FileItem } from "@/features/document/types";
import { DocumentAIChatSidebar } from "@/features/document/components/DocumentAIChatSidebar";
import { classDocumentsAPI } from "@/features/document/api";
import { DocumentContentViewer } from "@/features/document/components/DocumentContentViewer";
import { Badge, Button, Tabs } from "@shared/components/ui";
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
      status: currentInitial?.status,
      embeddingStatus: currentInitial?.embeddingStatus,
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

  const shouldPollStatus =
    Boolean(isOpen && documentId && modalKey && isMetadataReady) &&
    (fileData?.status === "UPLOADING" ||
      (fileData?.status !== "ERROR" && fileData?.embeddingStatus === "PENDING"));

  useEffect(() => {
    if (!shouldPollStatus || !documentId || !modalKey) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const pollStatus = async () => {
      try {
        if (document.hidden) return;
        const res = await classDocumentsAPI.getDocumentDetail(documentId);
        const nextStatus = res?.data?.status;
        const nextEmbeddingStatus = res?.data?.embedding_status;
        if (cancelled || (!nextStatus && !nextEmbeddingStatus)) return;
        setLoadedMeta((prev) => {
          if (!prev || prev.key !== modalKey) return prev;
          const mergedStatus = nextStatus ?? prev.data.status;
          const mergedEmbedding = nextEmbeddingStatus ?? prev.data.embeddingStatus;
          if (
            mergedStatus === prev.data.status &&
            mergedEmbedding === prev.data.embeddingStatus
          ) {
            return prev;
          }
          return {
            ...prev,
            data: {
              ...prev.data,
              status: mergedStatus,
              embeddingStatus: mergedEmbedding,
            },
          };
        });
      } catch (error) {
        console.warn("Không thể cập nhật trạng thái tài liệu:", error);
      } finally {
        if (!cancelled) timer = setTimeout(pollStatus, 10000);
      }
    };
    timer = setTimeout(pollStatus, 10000);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [shouldPollStatus, documentId, modalKey]);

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
      showToast("Không thể cập nhật trạng thái lưu.", ToastType.ERROR);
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
  const isUploadingDoc = headerFile?.status === "UPLOADING";
  const isErrorDoc = headerFile?.status === "ERROR";
  const isAiPreparing = !isUploadingDoc && !isErrorDoc && headerFile?.embeddingStatus === "PENDING";
  const isAiLocked = !isMetadataReady || isUploadingDoc || isErrorDoc || isAiPreparing;
  const aiButtonTitle = isAiPreparing
    ? "Trợ lý AI đang đọc tài liệu này và sẽ tự mở khi sẵn sàng. Bạn vẫn có thể xem và tải tài liệu bình thường."
    : isUploadingDoc
      ? "Tài liệu đang được xử lý. Vui lòng chờ trong giây lát."
      : isErrorDoc
        ? "Tài liệu xử lý chưa thành công nên chưa thể dùng trợ lý AI."
        : "Hỏi trợ lý AI về tài liệu này";
  const aiButtonLabel = isAIOpen && !isAiLocked
    ? "Đóng AI"
    : isAiPreparing
      ? "AI đang đọc"
      : isUploadingDoc
        ? "Đang xử lý"
        : "Hỏi AI";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Xem tài liệu ${displayTitle}`}
      className="fixed inset-0 z-50 flex flex-col bg-canvas text-ink"
    >
      <header className="relative z-10 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-hairline bg-surface px-3 sm:px-4">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trình xem tài liệu"
            title="Đóng (Esc)"
            className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-ui-control text-ink-2 transition-colors hover:bg-canvas-subtle hover:text-ink"
          >
            <Icons.ArrowLeft size={18} />
          </button>

          <div className="hidden shrink-0 sm:flex">
            <DocumentIcon extension={ext} size={20} />
          </div>

          {ext && (
            <span className="hidden shrink-0 md:inline-flex">
              <Badge variant="neutral">{ext.toUpperCase()}</Badge>
            </span>
          )}

          <div className="min-w-0 flex-1">
            <h2 className="truncate text-sm font-semibold text-ink" title={displayTitle}>
              {displayTitle}
            </h2>
            <p className="hidden truncate text-xs text-ink-2 sm:block">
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

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {isOffice && isMetadataReady && (
            <div className="hidden items-center gap-1.5 lg:flex">
              <Tabs<OfficeViewerEngine>
                ariaLabel="Trình xem tài liệu Office"
                variant="segmented"
                value={officeEngine}
                onChange={(next) => setEngineState({ key: modalKey, value: next })}
                items={[
                  { id: "office", label: "Office" },
                  { id: "google", label: "Google" },
                ]}
              />
              <button
                type="button"
                onClick={() => setReloadToken((n) => n + 1)}
                aria-label="Tải lại bản xem trước"
                title="Tải lại bản xem trước"
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-ui-control text-ink-2 hover:bg-canvas-subtle hover:text-ink"
              >
                <Icons.Refresh size={16} />
              </button>
              {viewerReadyInfo?.externalUrl && (
                <a
                  href={viewerReadyInfo.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Mở trong tab mới"
                  title="Mở trong tab mới"
                  className="inline-flex size-8 items-center justify-center rounded-ui-control text-ink-2 hover:bg-canvas-subtle hover:text-ink"
                >
                  <Icons.ArrowUpRight size={16} />
                </a>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleToggleLike}
            aria-pressed={Boolean(fileData?.isLiked)}
            aria-label={fileData?.isLiked ? "Bỏ lưu" : "Lưu tài liệu"}
            title={fileData?.isLiked ? "Bỏ lưu" : "Lưu tài liệu"}
            className={cn(
              "inline-flex size-8 cursor-pointer items-center justify-center rounded-ui-control transition-colors hover:bg-canvas-subtle",
              fileData?.isLiked ? "text-accent-strong" : "text-ink-2 hover:text-ink",
            )}
          >
            {fileData?.isLiked ? (
              <Icons.BookmarkFilled size={17} />
            ) : (
              <Icons.Bookmark size={17} />
            )}
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            aria-label="Sao chép liên kết tài liệu"
            title="Sao chép liên kết"
            className="hidden size-8 cursor-pointer items-center justify-center rounded-ui-control text-ink-2 transition-colors hover:bg-canvas-subtle hover:text-ink sm:inline-flex"
          >
            {copiedLink ? (
              <Icons.Check size={17} className="text-success-text" />
            ) : (
              <Icons.Share size={17} />
            )}
          </button>

          <Button
            variant="outline"
            size="sm"
            disabled={isAiLocked}
            title={aiButtonTitle}
            onClick={() => {
              if (!isAiLocked) setIsAIOpen((prev) => !prev);
            }}
            aria-pressed={isAIOpen && !isAiLocked}
            leftIcon={
              isAiPreparing || isUploadingDoc ? (
                <Icons.Clock size={15} />
              ) : (
                <Icons.Assistant size={15} />
              )
            }
          >
            <span className="hidden sm:inline">{aiButtonLabel}</span>
            <span className="sm:hidden">AI</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handleDownload}
            aria-label="Tải xuống tài liệu"
            leftIcon={<Icons.Download size={15} />}
          >
            <span className="hidden sm:inline">Tải xuống</span>
          </Button>
        </div>
      </header>

      {isMetadataReady && isAiPreparing && (
        <div
          role="status"
          className="flex shrink-0 items-center justify-center gap-2 border-b border-hairline bg-warning/[0.1] px-4 py-2 text-xs text-warning-text"
        >
          <Icons.Clock size={14} className="shrink-0" />
          <span>
            Trợ lý AI đang đọc tài liệu này và sẽ tự mở khi sẵn sàng. Bạn vẫn có thể xem và tải về bình thường.
          </span>
        </div>
      )}

      {isOffice && isMetadataReady && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-hairline bg-canvas-subtle px-3 py-1.5 lg:hidden">
          <Tabs<OfficeViewerEngine>
            ariaLabel="Trình xem tài liệu Office"
            variant="segmented"
            value={officeEngine}
            onChange={(next) => setEngineState({ key: modalKey, value: next })}
            items={[
              { id: "office", label: "Office" },
              { id: "google", label: "Google" },
            ]}
          />
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setReloadToken((n) => n + 1)}
              aria-label="Tải lại bản xem trước"
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-ui-control text-ink-2 hover:bg-surface-3"
            >
              <Icons.Refresh size={16} />
            </button>
            {viewerReadyInfo?.externalUrl && (
              <a
                href={viewerReadyInfo.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Mở trong tab mới"
                className="inline-flex size-8 items-center justify-center rounded-ui-control text-ink-2 hover:bg-surface-3"
              >
                <Icons.ArrowUpRight size={16} />
              </a>
            )}
          </div>
        </div>
      )}

      <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-canvas-subtle p-2 sm:p-3">
        <div className="relative flex size-full items-center justify-center overflow-hidden rounded-ui-card border border-hairline bg-surface">
          {!isMetadataReady ? (
            <div role="status" className="flex flex-col items-center gap-3 text-ink-2">
              <Icons.Refresh size={22} className="animate-spin text-accent-strong" />
              <p className="text-sm">Đang tải thông tin tài liệu…</p>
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
        isOpen={isAIOpen && !isAiLocked}
        onClose={() => setIsAIOpen(false)}
        file={fileData}
        classId={classId}
      />
    </div>
  );
};
