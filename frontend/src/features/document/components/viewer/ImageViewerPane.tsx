import React, { useEffect } from "react";
import { Maximize2, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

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
    <div className="w-full h-full relative bg-[var(--bg-surface-2)] rounded-[var(--r-lg)] overflow-hidden">
      {mode === "inline" && onOpenFullScreen && (
        <button
          type="button"
          onClick={onOpenFullScreen}
          className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/80 hover:bg-slate-900 text-white rounded-[var(--r-md)] text-xs font-semibold shadow-[var(--shadow-sm)] backdrop-blur transition-[background-color,transform] duration-140 active:scale-[0.97]"
        >
          <Maximize2 size={13} aria-hidden="true" />
          <span>Toàn màn hình</span>
        </button>
      )}

      {/* Using explicit width scaling instead of CSS transform scale avoids negative-scroll clipping */}
      <div className="w-full h-full overflow-auto custom-scrollbar grid place-items-center p-4">
        <img
          key={`img-${documentId}`}
          src={blobUrl}
          alt={fileName}
          style={
            mode === "fullscreen" && imageZoom !== 1
              ? { width: `${zoomPercent}%`, maxWidth: "none", maxHeight: "none" }
              : undefined
          }
          className="max-h-full max-w-full object-contain rounded-[var(--r-md)] select-none"
        />
      </div>

      {mode === "fullscreen" && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 bg-slate-900/85 backdrop-blur-md text-white px-2 py-1 rounded-full shadow-[var(--shadow-lg)] border border-white/10">
          <button
            type="button"
            onClick={() =>
              onZoomChange(Math.max(0.5, Number((imageZoom - 0.25).toFixed(2))))
            }
            aria-label="Thu nhỏ ảnh"
            title="Thu nhỏ (-)"
            className="p-1.5 rounded-full hover:bg-white/15 transition-[background-color] duration-140"
          >
            <ZoomOut size={16} aria-hidden="true" />
          </button>
          <span className="text-xs font-semibold min-w-[46px] text-center tabular-nums">
            {zoomPercent}%
          </span>
          <button
            type="button"
            onClick={() =>
              onZoomChange(Math.min(3, Number((imageZoom + 0.25).toFixed(2))))
            }
            aria-label="Phóng to ảnh"
            title="Phóng to (+)"
            className="p-1.5 rounded-full hover:bg-white/15 transition-[background-color] duration-140"
          >
            <ZoomIn size={16} aria-hidden="true" />
          </button>
          {imageZoom !== 1 && (
            <button
              type="button"
              onClick={() => onZoomChange(1)}
              aria-label="Đặt lại tỷ lệ 100%"
              title="Đặt lại 100% (0)"
              className="p-1.5 rounded-full hover:bg-white/15 transition-[background-color] duration-140"
            >
              <RotateCcw size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
