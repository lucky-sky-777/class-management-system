import React from "react";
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
  return (
    <div className="w-full h-full relative flex items-center justify-center overflow-auto bg-[var(--bg-surface-2)] rounded-xl">
      {mode === "inline" && onOpenFullScreen && (
        <button
          type="button"
          onClick={onOpenFullScreen}
          className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-3 py-1.5 bg-black/75 hover:bg-black text-white rounded-lg text-xs font-medium shadow backdrop-blur transition-colors"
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
              onZoomChange(Math.max(0.5, Number((imageZoom - 0.25).toFixed(2))))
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
              onZoomChange(Math.min(3, Number((imageZoom + 0.25).toFixed(2))))
            }
            className="p-1.5 rounded-full hover:bg-white/15 transition-colors"
            title="Phóng to"
          >
            <ZoomIn size={16} />
          </button>
          {imageZoom !== 1 && (
            <button
              type="button"
              onClick={() => onZoomChange(1)}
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
};
