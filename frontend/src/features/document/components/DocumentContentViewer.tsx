// src/features/document/components/DocumentContentViewer.tsx
import React, { useEffect, useState, useRef } from "react";
import {
  Loader2,
  Maximize2,
  RefreshCw,
  ExternalLink,
  Download,
  Copy,
  Check,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  AlertCircle,
} from "lucide-react";
import { classDocumentsAPI } from "@/features/document/api";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";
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

  // Load preview source depending on file type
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

  // Compute Office viewer URLs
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
  const showSlowHint = Boolean(
    isIframeLoading && slowIframeKey === iframeKey,
  );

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

  // Loading state
  if (isLoading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-[var(--ink-3)] p-6">
        <Loader2 className="animate-spin text-[var(--primary)]" size={34} />
        <p className="text-sm font-medium">
          {isOffice
            ? "Đang chuẩn bị bản xem trước tài liệu..."
            : "Đang nạp dữ liệu tài liệu..."}
        </p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center p-6">
        <div className="text-center text-[var(--ink-2)] p-8 bg-[var(--bg-surface)] border border-[var(--rule)] rounded-2xl max-w-md shadow-sm">
          <AlertCircle
            size={44}
            className="mx-auto mb-3 text-[var(--red)] opacity-80"
          />
          <p className="text-sm font-medium text-[var(--red)] mb-4">{error}</p>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleReloadOffice}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[var(--bg-surface-2)] hover:opacity-80 text-[var(--ink-1)] border border-[var(--rule)] rounded-lg text-xs font-semibold transition-all"
            >
              <RefreshCw size={14} /> Thử lại
            </button>
            {onDownload && (
              <button
                type="button"
                onClick={onDownload}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[var(--primary)] hover:opacity-90 text-white rounded-lg text-xs font-semibold transition-all"
              >
                <Download size={14} /> Tải về máy
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 1. Office documents (Word, PowerPoint, Excel, OpenDocument, RTF)
  if (isOffice && officeViewerUrl) {
    const alternateEngine: OfficeViewerEngine =
      activeEngine === "office" ? "google" : "office";

    return (
      <div className="w-full h-full relative flex flex-col bg-white dark:bg-[#1e1f22] rounded-xl overflow-hidden border border-[var(--rule)]">
        {/* Inline floating Zalo-style toolbar */}
        {mode === "inline" && (
          <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 bg-black/75 backdrop-blur-md text-white px-2 py-1.5 rounded-xl shadow-lg border border-white/10">
            <div className="flex items-center bg-white/10 rounded-lg p-0.5 text-[11px] font-medium">
              <button
                type="button"
                onClick={() => handleSwitchEngine("office")}
                className={`px-2 py-1 rounded-md transition-colors ${
                  activeEngine === "office"
                    ? "bg-white text-gray-900 font-semibold shadow-sm"
                    : "text-white/80 hover:text-white"
                }`}
                title="Xem bằng Microsoft Office Online"
              >
                Office
              </button>
              <button
                type="button"
                onClick={() => handleSwitchEngine("google")}
                className={`px-2 py-1 rounded-md transition-colors ${
                  activeEngine === "google"
                    ? "bg-white text-gray-900 font-semibold shadow-sm"
                    : "text-white/80 hover:text-white"
                }`}
                title="Xem bằng Google Docs Viewer"
              >
                Google
              </button>
            </div>

            <button
              type="button"
              onClick={handleReloadOffice}
              className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
              title="Tải lại bản xem trước"
            >
              <RefreshCw size={14} />
            </button>

            {officeExternalUrl && (
              <a
                href={officeExternalUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
                title="Mở trong tab mới"
              >
                <ExternalLink size={14} />
              </a>
            )}

            {onOpenFullScreen && (
              <button
                type="button"
                onClick={onOpenFullScreen}
                className="flex items-center gap-1 px-2.5 py-1 bg-[var(--primary)] hover:opacity-90 text-white rounded-lg text-xs font-semibold transition-all ml-0.5"
              >
                <Maximize2 size={13} />
                <span className="hidden sm:inline">Toàn màn hình</span>
              </button>
            )}
          </div>
        )}

        {/* Loading overlay until iframe finishes loading */}
        {isIframeLoading && (
          <div className="absolute inset-0 z-10 bg-[var(--bg-surface)]/90 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 pointer-events-none">
            <Loader2
              className="animate-spin text-[var(--primary)]"
              size={32}
            />
            <p className="text-xs sm:text-sm font-medium text-[var(--ink-2)]">
              Đang tải bản xem trước qua{" "}
              {activeEngine === "office" ? "Office Online" : "Google Viewer"}...
            </p>
          </div>
        )}

        {/* Slow load / blocked fallback banner */}
        {showSlowHint && isIframeLoading && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-24px)] max-w-xl bg-[var(--bg-surface)]/95 backdrop-blur-md border border-[var(--rule)] rounded-xl px-4 py-2.5 shadow-lg flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[var(--ink-2)]">
              Tải bản xem trước lâu hơn bình thường?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSwitchEngine(alternateEngine)}
                className="px-2.5 py-1 rounded-lg bg-[var(--primary)] text-white text-xs font-semibold hover:opacity-90 transition-all"
              >
                Thử{" "}
                {alternateEngine === "google"
                  ? "Google Viewer"
                  : "Office Online"}
              </button>
              <button
                type="button"
                onClick={handleReloadOffice}
                className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface-2)] text-[var(--ink-1)] border border-[var(--rule)] text-xs font-medium hover:opacity-80 transition-all"
              >
                Tải lại
              </button>
              {onDownload && (
                <button
                  type="button"
                  onClick={onDownload}
                  className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface-2)] text-[var(--ink-1)] border border-[var(--rule)] text-xs font-medium hover:opacity-80 transition-all"
                >
                  Tải xuống
                </button>
              )}
            </div>
          </div>
        )}

        <iframe
          key={iframeKey}
          src={officeViewerUrl}
          title={fileName}
          className="w-full h-full border-none bg-white"
          onLoad={() => setLoadedIframeKey(iframeKey)}
        />
      </div>
    );
  }

  // 2. PDF
  if (isPdf && blobUrl) {
    return (
      <div className="w-full h-full relative flex flex-col rounded-xl overflow-hidden border border-[var(--rule)] bg-white">
        {mode === "inline" && onOpenFullScreen && (
          <button
            type="button"
            onClick={onOpenFullScreen}
            className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-3 py-1.5 bg-black/75 hover:bg-black text-white rounded-lg text-xs font-medium shadow backdrop-blur transition-all"
          >
            <Maximize2 size={14} /> Toàn màn hình
          </button>
        )}
        <iframe
          key={`pdf-${documentId}`}
          src={blobUrl}
          className="w-full h-full border-none"
          title={fileName}
        />
      </div>
    );
  }

  // 3. Images
  if (isImage && blobUrl) {
    return (
      <div className="w-full h-full relative flex items-center justify-center overflow-auto bg-[var(--bg-surface-2)] rounded-xl">
        {mode === "inline" && onOpenFullScreen && (
          <button
            type="button"
            onClick={onOpenFullScreen}
            className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-3 py-1.5 bg-black/75 hover:bg-black text-white rounded-lg text-xs font-medium shadow backdrop-blur transition-all"
          >
            <Maximize2 size={14} /> Toàn màn hình
          </button>
        )}

        <img
          key={`img-${documentId}`}
          src={blobUrl}
          alt={fileName}
          style={
            mode === "fullscreen"
              ? {
                  transform: `scale(${imageZoom})`,
                  transformOrigin: "center center",
                }
              : undefined
          }
          className="max-h-full max-w-full object-contain rounded-lg transition-transform duration-150 select-none"
        />

        {mode === "fullscreen" && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 bg-black/75 backdrop-blur-md text-white px-2.5 py-1.5 rounded-full shadow-lg border border-white/10">
            <button
              type="button"
              onClick={() =>
                setZoomState({
                  key: docKey,
                  value: Math.max(0.5, Number((imageZoom - 0.25).toFixed(2))),
                })
              }
              className="p-1.5 rounded-full hover:bg-white/15 transition-colors"
              title="Thu nhỏ"
            >
              <ZoomOut size={16} />
            </button>
            <span className="text-xs font-semibold min-w-[46px] text-center">
              {Math.round(imageZoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() =>
                setZoomState({
                  key: docKey,
                  value: Math.min(3, Number((imageZoom + 0.25).toFixed(2))),
                })
              }
              className="p-1.5 rounded-full hover:bg-white/15 transition-colors"
              title="Phóng to"
            >
              <ZoomIn size={16} />
            </button>
            {imageZoom !== 1 && (
              <button
                type="button"
                onClick={() => setZoomState({ key: docKey, value: 1 })}
                className="p-1.5 rounded-full hover:bg-white/15 transition-colors ml-0.5"
                title="Đặt lại tỷ lệ 100%"
              >
                <RotateCcw size={15} />
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  // 4. Text / Markdown / CSV / JSON / Log
  if (isText && textContent !== null) {
    return (
      <div className="w-full h-full relative flex flex-col bg-[var(--bg-surface)] border border-[var(--rule)] rounded-xl overflow-hidden shadow-sm">
        <div className="shrink-0 px-4 py-2.5 border-b border-[var(--rule)] bg-[var(--bg-surface-2)] flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-wider">
            Nội dung tệp .{ext}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyText}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--rule)] text-xs font-medium text-[var(--ink-2)] hover:text-[var(--ink-1)] transition-all"
            >
              {copiedText ? (
                <>
                  <Check size={13} className="text-emerald-500" />
                  <span>Đã sao chép</span>
                </>
              ) : (
                <>
                  <Copy size={13} />
                  <span>Sao chép nội dung</span>
                </>
              )}
            </button>
            {mode === "inline" && onOpenFullScreen && (
              <button
                type="button"
                onClick={onOpenFullScreen}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-[var(--primary)] text-white rounded-lg text-xs font-semibold hover:opacity-90 transition-all"
              >
                <Maximize2 size={13} />
                <span>Toàn màn hình</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-auto p-5 sm:p-8 bg-white dark:bg-[var(--bg-surface)]">
          <pre className="max-w-4xl mx-auto whitespace-pre-wrap break-words font-mono text-xs sm:text-sm leading-relaxed text-[var(--ink-1)]">
            {textContent || "(Tệp trống)"}
          </pre>
        </div>
      </div>
    );
  }

  // 5. Unsupported formats
  return (
    <div className="w-full h-full flex items-center justify-center p-6">
      <div className="text-center p-8 bg-[var(--bg-surface)] border border-[var(--rule)] rounded-2xl text-[var(--ink-2)] max-w-md shadow-sm flex flex-col items-center">
        <DocumentIcon extension={ext} size={40} className="mb-4 p-3 rounded-xl" />
        <h3 className="font-semibold text-[var(--ink-1)] mb-2 text-base sm:text-lg">
          Định dạng {ext ? ext.toUpperCase() : "này"} không hỗ trợ xem trực tiếp
        </h3>
        <p className="text-xs sm:text-sm text-[var(--ink-3)] mb-6">
          Vui lòng tải tài liệu về thiết bị để mở bằng ứng dụng tương thích
          {mode === "fullscreen"
            ? " hoặc sử dụng tính năng Hỏi đáp AI ở góc trên."
            : "."}
        </p>
        {onDownload && (
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--primary)] text-white rounded-xl text-sm font-semibold hover:opacity-90 transition-all shadow-sm active:scale-95"
          >
            <Download size={17} /> Tải file về máy
          </button>
        )}
      </div>
    </div>
  );
};
