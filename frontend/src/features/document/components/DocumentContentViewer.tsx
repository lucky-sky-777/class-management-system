// src/features/document/components/DocumentContentViewer.tsx
import React, { useEffect, useState, useRef } from "react";
import { AlertCircle, Download, Loader2, Maximize2, RefreshCw } from "lucide-react";
import { classDocumentsAPI } from "@/features/document/api";
import {
  buildOfficeExternalUrl,
  buildOfficeViewerUrl,
  isImageExtension,
  isOfficeExtension,
  isPdfExtension,
  isTextExtension,
  normalizeExtension,
  type OfficeViewerEngine,
  type OfficeViewerReadyInfo,
} from "@/features/document/utils/documentPreviewUtils";
import { OfficeViewerPane } from "./viewer/OfficeViewerPane";
import { ImageViewerPane } from "./viewer/ImageViewerPane";
import { TextViewerPane } from "./viewer/TextViewerPane";
import { UnsupportedViewerPane } from "./viewer/UnsupportedViewerPane";

interface DocumentContentViewerProps {
  documentId: string | number;
  fileName: string;
  fileExtension: string;
  mode?: "inline" | "fullscreen";
  officeEngine?: OfficeViewerEngine;
  onOfficeEngineChange?: (engine: OfficeViewerEngine) => void;
  reloadToken?: number;
  onViewerUrlReady?: (info: OfficeViewerReadyInfo | null) => void;
  onOpenFullScreen?: () => void;
  onDownload?: () => void;
}

interface LoadResult {
  key: string;
  presignedUrl: string | null;
  blobUrl: string | null;
  textContent: string | null;
  error: string | null;
}

export const DocumentContentViewer: React.FC<DocumentContentViewerProps> = ({
  documentId,
  fileName,
  fileExtension,
  mode = "inline",
  officeEngine: controlledEngine,
  onOfficeEngineChange,
  reloadToken = 0,
  onViewerUrlReady,
  onOpenFullScreen,
  onDownload,
}) => {
  const ext = normalizeExtension(fileExtension);
  const isOffice = isOfficeExtension(ext);
  const isPdf = isPdfExtension(ext);
  const isImage = isImageExtension(ext);
  const isText = isTextExtension(ext);
  const isPreviewable = isOffice || isPdf || isImage || isText;

  const [internalEngine, setInternalEngine] =
    useState<OfficeViewerEngine>("office");
  const activeEngine = controlledEngine ?? internalEngine;

  const setActiveEngine = (next: OfficeViewerEngine) => {
    if (controlledEngine === undefined) {
      setInternalEngine(next);
    }
    onOfficeEngineChange?.(next);
  };

  const [localReloadKey, setLocalReloadKey] = useState<number>(0);
  const fetchKey = `${documentId}|${ext}|${reloadToken}|${localReloadKey}`;
  const docKey = `${documentId}|${ext}`;

  const [loadResult, setLoadResult] = useState<LoadResult | null>(null);
  const [loadedIframeKey, setLoadedIframeKey] = useState<string | null>(null);
  const [slowIframeKey, setSlowIframeKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [zoomState, setZoomState] = useState<{ key: string; value: number }>({
    key: docKey,
    value: 1,
  });

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onViewerUrlReadyRef = useRef(onViewerUrlReady);

  useEffect(() => {
    onViewerUrlReadyRef.current = onViewerUrlReady;
  }, [onViewerUrlReady]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const isCurrentResult = loadResult?.key === fetchKey;
  const isLoading = Boolean(documentId && isPreviewable && !isCurrentResult);
  const presignedUrl = isCurrentResult ? loadResult.presignedUrl : null;
  const blobUrl = isCurrentResult ? loadResult.blobUrl : null;
  const textContent = isCurrentResult ? loadResult.textContent : null;
  const error = isCurrentResult ? loadResult.error : null;

  const imageZoom = zoomState.key === docKey ? zoomState.value : 1;
  const copiedText = copiedKey === docKey;

  useEffect(() => {
    let activeBlobUrl: string | null = null;
    let isCancelled = false;

    if (!documentId || !isPreviewable) {
      return;
    }

    if (isOffice) {
      classDocumentsAPI
        .getPreviewUrl(documentId)
        .then((res) => {
          if (isCancelled) return;
          const url = res?.data?.url;
          if (!url) {
            throw new Error("Không nhận được đường dẫn xem trước từ máy chủ.");
          }
          setLoadResult({
            key: fetchKey,
            presignedUrl: url,
            blobUrl: null,
            textContent: null,
            error: null,
          });
        })
        .catch((err: unknown) => {
          if (isCancelled) return;
          console.error("Lỗi lấy preview URL:", err);
          const message =
            err instanceof Error
              ? err.message
              : "Không thể khởi tạo trình xem trước tài liệu.";
          setLoadResult({
            key: fetchKey,
            presignedUrl: null,
            blobUrl: null,
            textContent: null,
            error: message,
          });
        });
    } else {
      classDocumentsAPI
        .getFileBlob(documentId)
        .then(async (blob) => {
          if (isCancelled) return;

          if (
            blob.type.includes("application/json") ||
            (blob.type.includes("json") && !isText)
          ) {
            const errorText = await blob.text();
            console.error("Lỗi từ server:", errorText);
            throw new Error(
              "Không thể tải tài liệu. Tài liệu có thể đã bị xóa hoặc bạn không có quyền truy cập.",
            );
          }

          if (blob.size === 0 && !isText) {
            throw new Error("Tài liệu trống (0 bytes).");
          }

          if (isText) {
            const decoded = await blob.text();
            if (isCancelled) return;
            setLoadResult({
              key: fetchKey,
              presignedUrl: null,
              blobUrl: null,
              textContent: decoded,
              error: null,
            });
          } else {
            activeBlobUrl = URL.createObjectURL(blob);
            setLoadResult({
              key: fetchKey,
              presignedUrl: null,
              blobUrl: activeBlobUrl,
              textContent: null,
              error: null,
            });
          }
        })
        .catch((err: unknown) => {
          if (isCancelled) return;
          console.error("Lỗi khi nạp tài liệu:", err);
          const message =
            err instanceof Error
              ? err.message
              : "Không thể đọc nội dung tài liệu này.";
          setLoadResult({
            key: fetchKey,
            presignedUrl: null,
            blobUrl: null,
            textContent: null,
            error: message,
          });
        });
    }

    return () => {
      isCancelled = true;
      if (activeBlobUrl) {
        URL.revokeObjectURL(activeBlobUrl);
      }
    };
  }, [documentId, isPreviewable, isOffice, isText, fetchKey]);

  const officeViewerUrl =
    isOffice && presignedUrl
      ? buildOfficeViewerUrl(presignedUrl, activeEngine)
      : null;

  const officeExternalUrl =
    isOffice && presignedUrl
      ? buildOfficeExternalUrl(presignedUrl, activeEngine)
      : null;

  const iframeKey = `${fetchKey}|${activeEngine}`;
  const isIframeLoading = Boolean(
    isOffice && officeViewerUrl && loadedIframeKey !== iframeKey,
  );
  const showSlowHint = Boolean(isIframeLoading && slowIframeKey === iframeKey);

  useEffect(() => {
    if (isOffice && presignedUrl && officeViewerUrl && officeExternalUrl) {
      onViewerUrlReadyRef.current?.({
        viewerUrl: officeViewerUrl,
        externalUrl: officeExternalUrl,
        presignedUrl,
        engine: activeEngine,
      });
    } else {
      onViewerUrlReadyRef.current?.(null);
    }
  }, [isOffice, presignedUrl, officeViewerUrl, officeExternalUrl, activeEngine]);

  useEffect(() => {
    if (!isIframeLoading) return;
    const timer = setTimeout(() => {
      setSlowIframeKey(iframeKey);
    }, 10000);
    return () => clearTimeout(timer);
  }, [isIframeLoading, iframeKey]);

  const handleSwitchEngine = (next: OfficeViewerEngine) => {
    if (next === activeEngine) return;
    setActiveEngine(next);
  };

  const handleReloadOffice = () => {
    setLocalReloadKey((k) => k + 1);
  };

  const handleCopyText = async () => {
    if (textContent === null) return;
    try {
      await navigator.clipboard.writeText(textContent);
      setCopiedKey(docKey);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedKey(null), 2000);
    } catch (err) {
      console.error("Không thể sao chép nội dung:", err);
    }
  };

  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="w-full h-full flex flex-col items-center justify-center gap-3 text-[var(--ink-3)] p-6"
      >
        <Loader2 className="animate-spin text-[var(--primary)]" size={30} aria-hidden="true" />
        <p className="text-sm font-medium">
          {isOffice
            ? "Đang chuẩn bị bản xem trước tài liệu…"
            : "Đang tải dữ liệu tài liệu…"}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="w-full h-full flex items-center justify-center p-6">
        <div className="text-center text-[var(--ink-2)] p-6 sm:p-8 bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] max-w-md shadow-[var(--shadow-sm)]">
          <AlertCircle
            size={36}
            className="mx-auto mb-3 text-[var(--red)]"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-[var(--red-text)] mb-4">{error}</p>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleReloadOffice}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[var(--bg-surface-2)] hover:bg-[var(--bg-surface-3)] text-[var(--ink-1)] border border-[var(--rule-md)] rounded-[var(--r-md)] text-xs font-semibold transition-[background-color] duration-140"
            >
              <RefreshCw size={14} aria-hidden="true" /> Thử lại
            </button>
            {onDownload && (
              <button
                type="button"
                onClick={onDownload}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[var(--primary-solid)] hover:bg-[var(--primary-solid-hover)] text-white rounded-[var(--r-md)] text-xs font-semibold transition-[background-color] duration-140"
              >
                <Download size={14} aria-hidden="true" /> Tải về máy
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (isOffice && officeViewerUrl) {
    return (
      <OfficeViewerPane
        fileName={fileName}
        mode={mode}
        activeEngine={activeEngine}
        officeViewerUrl={officeViewerUrl}
        officeExternalUrl={officeExternalUrl}
        iframeKey={iframeKey}
        isIframeLoading={isIframeLoading}
        showSlowHint={showSlowHint}
        onSwitchEngine={handleSwitchEngine}
        onReload={handleReloadOffice}
        onIframeLoad={() => setLoadedIframeKey(iframeKey)}
        onOpenFullScreen={onOpenFullScreen}
        onDownload={onDownload}
      />
    );
  }

  if (isPdf && blobUrl) {
    return (
      <div className="w-full h-full flex flex-col rounded-[var(--r-lg)] overflow-hidden border border-[var(--rule)] bg-[var(--bg-surface)]">
        <div className="shrink-0 px-3 py-1.5 border-b border-[var(--rule)] bg-[var(--bg-surface-2)] flex items-center justify-between gap-2">
          <span className="text-xs font-semibold font-mono text-[var(--ink-3)] uppercase">
            PDF
          </span>
          <div className="flex items-center gap-2">
            <a
              href={blobUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="sm:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-[var(--r-sm)] bg-[var(--bg-surface)] border border-[var(--rule-md)] text-xs font-semibold text-[var(--ink-1)]"
            >
              Mở tab mới
            </a>
            {mode === "inline" && onOpenFullScreen && (
              <button
                type="button"
                onClick={onOpenFullScreen}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[var(--primary-solid)] hover:bg-[var(--primary-solid-hover)] text-white rounded-[var(--r-sm)] text-xs font-semibold transition-[background-color] duration-140"
              >
                <Maximize2 size={13} aria-hidden="true" />
                <span>Toàn màn hình</span>
              </button>
            )}
          </div>
        </div>
        <iframe
          key={`pdf-${documentId}`}
          src={blobUrl}
          className="w-full flex-1 min-h-0 border-0 bg-white"
          title={fileName}
        />
      </div>
    );
  }

  if (isImage && blobUrl) {
    return (
      <ImageViewerPane
        documentId={documentId}
        fileName={fileName}
        blobUrl={blobUrl}
        mode={mode}
        imageZoom={imageZoom}
        onZoomChange={(value) => setZoomState({ key: docKey, value })}
        onOpenFullScreen={onOpenFullScreen}
      />
    );
  }

  if (isText && textContent !== null) {
    return (
      <TextViewerPane
        ext={ext}
        textContent={textContent}
        copiedText={copiedText}
        mode={mode}
        onCopyText={handleCopyText}
        onOpenFullScreen={onOpenFullScreen}
      />
    );
  }

  return (
    <UnsupportedViewerPane ext={ext} mode={mode} onDownload={onDownload} />
  );
};
