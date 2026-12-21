import React from "react";
import { ExternalLink, Loader2, Maximize2, RefreshCw } from "lucide-react";
import type { OfficeViewerEngine } from "@/features/document/utils/documentPreviewUtils";

interface OfficeViewerPaneProps {
  fileName: string;
  mode: "inline" | "fullscreen";
  activeEngine: OfficeViewerEngine;
  officeViewerUrl: string;
  officeExternalUrl: string | null;
  iframeKey: string;
  isIframeLoading: boolean;
  showSlowHint: boolean;
  onSwitchEngine: (engine: OfficeViewerEngine) => void;
  onReload: () => void;
  onIframeLoad: () => void;
  onOpenFullScreen?: () => void;
  onDownload?: () => void;
}

export const OfficeViewerPane: React.FC<OfficeViewerPaneProps> = ({
  fileName,
  mode,
  activeEngine,
  officeViewerUrl,
  officeExternalUrl,
  iframeKey,
  isIframeLoading,
  showSlowHint,
  onSwitchEngine,
  onReload,
  onIframeLoad,
  onOpenFullScreen,
  onDownload,
}) => {
  const alternateEngine: OfficeViewerEngine =
    activeEngine === "office" ? "google" : "office";

  return (
    <div className="w-full h-full relative flex flex-col bg-white dark:bg-[#1e1f22] rounded-xl overflow-hidden border border-[var(--rule)]">
      {mode === "inline" && (
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 bg-black/75 backdrop-blur-md text-white px-2 py-1.5 rounded-xl shadow-lg border border-white/10">
          <div className="flex items-center bg-white/10 rounded-lg p-0.5 text-[11px] font-medium">
            <button
              type="button"
              onClick={() => onSwitchEngine("office")}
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
              onClick={() => onSwitchEngine("google")}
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
            onClick={onReload}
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
              className="flex items-center gap-1 px-2.5 py-1 bg-[var(--primary)] hover:opacity-90 text-white rounded-lg text-xs font-semibold transition-[transform,background-color,border-color,color,opacity,box-shadow] ml-0.5"
            >
              <Maximize2 size={13} />
              <span className="hidden sm:inline">Toàn màn hình</span>
            </button>
          )}
        </div>
      )}

      {isIframeLoading && (
        <div className="absolute inset-0 z-10 bg-[var(--bg-surface)]/90 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 pointer-events-none">
          <Loader2 className="animate-spin text-[var(--primary)]" size={32} />
          <p className="text-xs sm:text-sm font-medium text-[var(--ink-2)]">
            Đang tải bản xem trước qua{" "}
            {activeEngine === "office" ? "Office Online" : "Google Viewer"}...
          </p>
        </div>
      )}

      {showSlowHint && isIframeLoading && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-24px)] max-w-xl bg-[var(--bg-surface)]/95 backdrop-blur-md border border-[var(--rule)] rounded-xl px-4 py-2.5 shadow-lg flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[var(--ink-2)]">
            Tải bản xem trước lâu hơn bình thường?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSwitchEngine(alternateEngine)}
              className="px-2.5 py-1 rounded-lg bg-[var(--primary)] text-white text-xs font-semibold hover:opacity-90 transition-[transform,background-color,border-color,color,opacity,box-shadow]"
            >
              Thử{" "}
              {alternateEngine === "google" ? "Google Viewer" : "Office Online"}
            </button>
            <button
              type="button"
              onClick={onReload}
              className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface-2)] text-[var(--ink-1)] border border-[var(--rule)] text-xs font-medium hover:opacity-80 transition-[transform,background-color,border-color,color,opacity,box-shadow]"
            >
              Tải lại
            </button>
            {onDownload && (
              <button
                type="button"
                onClick={onDownload}
                className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface-2)] text-[var(--ink-1)] border border-[var(--rule)] text-xs font-medium hover:opacity-80 transition-[transform,background-color,border-color,color,opacity,box-shadow]"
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
        onLoad={onIframeLoad}
      />
    </div>
  );
};
