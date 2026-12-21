import React, { useEffect } from "react";
import { Icons } from "@shared/components/icons";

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
    <div className="relative size-full overflow-hidden rounded-ui-card bg-canvas-subtle">
      {mode === "inline" && onOpenFullScreen && (
        <button
          type="button"
          onClick={onOpenFullScreen}
          className="absolute top-3 right-3 z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-ui-control border border-hairline bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-canvas-subtle"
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
        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-ui-card border border-hairline bg-surface px-2 py-1 shadow-elev-2">
          <button
            type="button"
            onClick={() =>
              onZoomChange(Math.max(0.5, Number((imageZoom - 0.25).toFixed(2))))
            }
            aria-label="Thu nhỏ ảnh"
            title="Thu nhỏ (-)"
            className="grid size-8 cursor-pointer place-items-center rounded-ui-control text-ink-2 hover:bg-canvas-subtle hover:text-ink"
          >
            <Icons.ZoomOut size={16} />
          </button>
          <span className="min-w-12 text-center text-xs font-medium tabular-nums text-ink">
            {zoomPercent}%
          </span>
          <button
            type="button"
            onClick={() =>
              onZoomChange(Math.min(3, Number((imageZoom + 0.25).toFixed(2))))
            }
            aria-label="Phóng to ảnh"
            title="Phóng to (+)"
            className="grid size-8 cursor-pointer place-items-center rounded-ui-control text-ink-2 hover:bg-canvas-subtle hover:text-ink"
          >
            <Icons.ZoomIn size={16} />
          </button>
          {imageZoom !== 1 && (
            <button
              type="button"
              onClick={() => onZoomChange(1)}
              aria-label="Đặt lại tỷ lệ 100%"
              title="Đặt lại 100% (0)"
              className="grid size-8 cursor-pointer place-items-center rounded-ui-control text-ink-2 hover:bg-canvas-subtle hover:text-ink"
            >
              <Icons.ArrowUturnLeft size={15} />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
