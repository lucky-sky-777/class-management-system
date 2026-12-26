import React, { useEffect, useState, useRef } from "react";
import { Icons } from "@shared/components/icons";
import { Button, Card } from "@shared/components/ui";
import { classDocumentsAPI } from "@/features/document/api";
import {
  isImageExtension,
  isOfficeExtension,
  isPdfExtension,
  isTextExtension,
  normalizeExtension,
} from "@/features/document/utils/documentPreviewUtils";
import { ImageViewerPane } from "./viewer/ImageViewerPane";
import { TextViewerPane } from "./viewer/TextViewerPane";
import { UnsupportedViewerPane } from "./viewer/UnsupportedViewerPane";

interface DocumentContentViewerProps {
  documentId: string | number;
  fileName: string;
  fileExtension: string;
  mode?: "inline" | "fullscreen";
  reloadToken?: number;
  onOpenFullScreen?: () => void;
  onDownload?: () => void;
}

interface LoadResult {
  key: string;
  blobUrl: string | null;
  textContent: string | null;
  error: string | null;
}

export const DocumentContentViewer: React.FC<DocumentContentViewerProps> = ({
  documentId,
  fileName,
  fileExtension,
  mode = "inline",
  reloadToken = 0,
  onOpenFullScreen,
  onDownload,
}) => {
  const ext = normalizeExtension(fileExtension);
  const isOffice = isOfficeExtension(ext);
  const isPdf = isPdfExtension(ext);
  const isImage = isImageExtension(ext);
  const isText = isOffice || isTextExtension(ext);
  const isPreviewable = isOffice || isPdf || isImage || isText;

  const [localReloadKey, setLocalReloadKey] = useState<number>(0);
  const fetchKey = `${documentId}|${ext}|${reloadToken}|${localReloadKey}`;
  const docKey = `${documentId}|${ext}`;

  const [loadResult, setLoadResult] = useState<LoadResult | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [zoomState, setZoomState] = useState<{ key: string; value: number }>({
    key: docKey,
    value: 1,
  });

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const isCurrentResult = loadResult?.key === fetchKey;
  const isLoading = Boolean(documentId && isPreviewable && !isCurrentResult);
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

    classDocumentsAPI.getFileBlob(documentId, isOffice)
        .then(async (blob) => {
          if (isCancelled) return;

          if (
            blob.type.includes("application/json") ||
            (blob.type.includes("json") && !isText)
          ) {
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
              blobUrl: null,
              textContent: decoded,
              error: null,
            });
          } else {
            activeBlobUrl = URL.createObjectURL(blob);
            setLoadResult({
              key: fetchKey,
              blobUrl: activeBlobUrl,
              textContent: null,
              error: null,
            });
          }
        })
        .catch((err: unknown) => {
          if (isCancelled) return;
          const message =
            err instanceof Error
              ? err.message
              : "Không thể đọc nội dung tài liệu này.";
          setLoadResult({
            key: fetchKey,
            blobUrl: null,
            textContent: null,
            error: message,
          });
        });

    return () => {
      isCancelled = true;
      if (activeBlobUrl) {
        URL.revokeObjectURL(activeBlobUrl);
      }
    };
  }, [documentId, isPreviewable, isOffice, isText, fetchKey]);

  const handleReload = () => {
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
        className="flex size-full flex-col items-center justify-center gap-3 p-6 text-ink-2"
      >
        <Icons.Refresh size={22} className="animate-spin text-accent-strong" />
        <p className="text-sm">
          {isOffice
            ? "Đang chuẩn bị bản xem trước tài liệu…"
            : "Đang tải dữ liệu tài liệu…"}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="flex size-full items-center justify-center p-6">
        <Card as="div" padded className="max-w-md text-center">
          <Icons.AlertCircle size={28} className="mx-auto mb-3 text-danger-text" />
          <p className="mb-4 text-sm text-danger-text">{error}</p>
          <div className="flex items-center justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleReload}
              leftIcon={<Icons.Refresh size={14} />}
            >
              Thử lại
            </Button>
            {onDownload && (
              <Button
                variant="primary"
                size="sm"
                onClick={onDownload}
                leftIcon={<Icons.Download size={14} />}
              >
                Tải về máy
              </Button>
            )}
          </div>
        </Card>
      </div>
    );
  }

  if (isPdf && blobUrl) {
    return (
      <div className="flex size-full flex-col overflow-hidden rounded-ui-card bg-surface">
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-hairline bg-canvas-subtle px-3 py-1.5">
          <span className="font-mono text-xs font-medium text-ink-2">PDF</span>
          <div className="flex items-center gap-2">
            <a
              href={blobUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-hairline bg-surface px-2.5 py-1 text-xs font-medium text-ink sm:hidden"
            >
              Mở tab mới
            </a>
            {mode === "inline" && onOpenFullScreen && (
              <Button
                variant="primary"
                size="xs"
                onClick={onOpenFullScreen}
                leftIcon={<Icons.ArrowsPointingOut size={13} />}
              >
                Toàn màn hình
              </Button>
            )}
          </div>
        </div>
        <iframe
          key={`pdf-${documentId}`}
          src={blobUrl}
          className="min-h-0 w-full flex-1 border-0 bg-canvas"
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
