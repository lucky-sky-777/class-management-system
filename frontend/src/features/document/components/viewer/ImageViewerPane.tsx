import React, { useEffect } from "react";
import { Glass, Icons } from "@/components/lg";

interface ImageViewerPaneProps {
  documentId: string | number;
  fileName: string;
  blobUrl: string;
  mode: "inline" | "fullscreen";
  imageZoom: number;
  onZoomChange: (zoom: number) => void;
  onOpenFullScreen?: () => void;
}

export const ImageViewerPane: React.FC<ImageViewerPaneProps> = ({
  documentId,
  fileName,
  blobUrl,
  mode,
  imageZoom,
  onZoomChange,
  onOpenFullScreen,
}) => {
  useEffect(() => {
    if (mode !== "fullscreen") return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === "+" || e.key === "=") {
        onZoomChange(Math.min(3, Number((imageZoom + 0.25).toFixed(2))));
      } else if (e.key === "-") {
        onZoomChange(Math.max(0.5, Number((imageZoom - 0.25).toFixed(2))));
      } else if (e.key === "0") {
        onZoomChange(1);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [mode, imageZoom, onZoomChange]);

  const zoomPercent = Math.round(imageZoom * 100);

  return (
    <div className="relative size-full overflow-hidden rounded-ui-card bg-surface-2">
      {mode === "inline" && onOpenFullScreen && (
        <button
          type="button"
          onClick={onOpenFullScreen}
          className="lg-glass lg-glass--clear lg-glass--dim lg-press absolute top-3 right-3 z-raised inline-flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-ui-caption font-medium"
        >
          <Icons.ArrowsPointingOut size={14} />
          <span>Toàn màn hình</span>
        </button>
      )}

      <div className="custom-scrollbar grid size-full place-items-center overflow-auto p-4">
        <img
          key={`img-${documentId}`}
          src={blobUrl}
          alt={fileName}
          style={
            mode === "fullscreen" && imageZoom !== 1
              ? { width: `${zoomPercent}%`, maxWidth: "none", maxHeight: "none" }
              : undefined
          }
          className="max-h-full max-w-full select-none rounded-ui-control object-contain"
        />
      </div>

      {mode === "fullscreen" && (
        <Glass
          variant="clear"
          dim
          shape="pill"
          className="absolute bottom-4 left-1/2 z-sticky flex -translate-x-1/2 items-center gap-1 px-2 py-1"
        >
          <button
            type="button"
            onClick={() =>
              onZoomChange(Math.max(0.5, Number((imageZoom - 0.25).toFixed(2))))
            }
            aria-label="Thu nhỏ ảnh"
            title="Thu nhỏ (-)"
            className="lg-hit grid size-8 place-items-center rounded-pill"
          >
            <Icons.ZoomOut size={16} />
          </button>
          <span className="min-w-12 text-center text-ui-caption font-medium tabular-nums">
            {zoomPercent}%
          </span>
          <button
            type="button"
            onClick={() =>
              onZoomChange(Math.min(3, Number((imageZoom + 0.25).toFixed(2))))
            }
            aria-label="Phóng to ảnh"
            title="Phóng to (+)"
            className="lg-hit grid size-8 place-items-center rounded-pill"
          >
            <Icons.ZoomIn size={16} />
          </button>
          {imageZoom !== 1 && (
            <button
              type="button"
              onClick={() => onZoomChange(1)}
              aria-label="Đặt lại tỷ lệ 100%"
              title="Đặt lại 100% (0)"
              className="lg-hit grid size-8 place-items-center rounded-pill"
            >
              <Icons.ArrowUturnLeft size={15} />
            </button>
          )}
        </Glass>
      )}
    </div>
  );
};
