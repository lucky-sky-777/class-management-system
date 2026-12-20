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
    <div className="w-full h-full relative flex flex-col bg-[var(--bg-surface)] rounded-[var(--r-lg)] overflow-hidden border border-[var(--rule)]">
      {mode === "inline" && (
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-[var(--rule)] bg-[var(--bg-surface-2)]">
          <div className="inline-flex items-center bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-sm)] p-0.5 text-xs font-semibold">
            <button
              type="button"
              aria-pressed={activeEngine === "office"}
              onClick={() => onSwitchEngine("office")}
              className={`px-2 py-1 rounded-[var(--r-xs)] transition-[background-color,color] duration-140 ${
                activeEngine === "office"
                  ? "bg-[var(--primary-fill)] text-[var(--primary-text)]"
                  : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
              }`}
            >
              Office
            </button>
            <button
              type="button"
              aria-pressed={activeEngine === "google"}
              onClick={() => onSwitchEngine("google")}
              className={`px-2 py-1 rounded-[var(--r-xs)] transition-[background-color,color] duration-140 ${
                activeEngine === "google"
                  ? "bg-[var(--primary-fill)] text-[var(--primary-text)]"
                  : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
              }`}
            >
              Google
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onReload}
              aria-label="Tải lại bản xem trước"
              title="Tải lại bản xem trước"
              className="p-1.5 rounded-[var(--r-sm)] text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface)] transition-[background-color,color] duration-140"
            >
              <RefreshCw size={14} aria-hidden="true" />
            </button>

            {officeExternalUrl && (
              <a
                href={officeExternalUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                aria-label="Mở trong tab mới"
                title="Mở trong tab mới"
                className="p-1.5 rounded-[var(--r-sm)] text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface)] transition-[background-color,color] duration-140"
              >
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            )}

            {onOpenFullScreen && (
              <button
                type="button"
                onClick={onOpenFullScreen}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--primary-solid)] hover:bg-[var(--primary-solid-hover)] text-white rounded-[var(--r-sm)] text-xs font-semibold transition-[background-color] duration-140"
              >
                <Maximize2 size={12} aria-hidden="true" />
                <span className="hidden sm:inline">Toàn màn hình</span>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="relative flex-1 min-h-0">
        {isIframeLoading && (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 z-10 bg-[var(--bg-surface)]/92 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 pointer-events-none"
          >
            <Loader2 className="animate-spin text-[var(--primary)]" size={28} aria-hidden="true" />
            <p className="text-xs sm:text-sm font-medium text-[var(--ink-2)] text-center px-4">
              Đang tải bản xem trước qua{" "}
              {activeEngine === "office" ? "Office Online" : "Google Viewer"}…
            </p>
          </div>
        )}

        {showSlowHint && isIframeLoading && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-24px)] max-w-xl bg-[var(--bg-surface)] border border-[var(--rule-md)] rounded-[var(--r-lg)] px-4 py-2.5 shadow-[var(--shadow-lg)] flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[var(--ink-2)]">
              Bản xem trước tải hơi lâu. Bạn có thể chuyển trình xem khác:
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSwitchEngine(alternateEngine)}
                className="px-2.5 py-1 rounded-[var(--r-sm)] bg-[var(--primary-solid)] text-white text-xs font-semibold hover:bg-[var(--primary-solid-hover)]"
              >
                Dùng {alternateEngine === "google" ? "Google Viewer" : "Office Online"}
              </button>
              <button
                type="button"
                onClick={onReload}
                className="px-2.5 py-1 rounded-[var(--r-sm)] bg-[var(--bg-surface-2)] text-[var(--ink-1)] border border-[var(--rule)] text-xs font-medium"
              >
                Tải lại
              </button>
              {onDownload && (
                <button
                  type="button"
                  onClick={onDownload}
                  className="px-2.5 py-1 rounded-[var(--r-sm)] bg-[var(--bg-surface-2)] text-[var(--ink-1)] border border-[var(--rule)] text-xs font-medium"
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
          className="w-full h-full border-0 bg-white"
          onLoad={onIframeLoad}
        />
      </div>
    </div>
  );
};
