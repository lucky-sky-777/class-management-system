import React from "react";
import { Icons } from "@shared/components/icons";
import { Button, Tabs } from "@shared/components/ui";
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
    <div className="relative flex size-full flex-col overflow-hidden rounded-ui-card bg-surface">
      {mode === "inline" && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-hairline bg-canvas-subtle px-3 py-2">
          <Tabs<OfficeViewerEngine>
            ariaLabel="Trình xem Office"
            variant="segmented"
            value={activeEngine}
            onChange={onSwitchEngine}
            items={[
              { id: "office", label: "Office" },
              { id: "google", label: "Google" },
            ]}
          />

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onReload}
              aria-label="Tải lại bản xem trước"
              title="Tải lại bản xem trước"
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-ui-control text-ink-2 transition-colors hover:bg-surface-3 hover:text-ink"
            >
              <Icons.Refresh size={16} />
            </button>

            {officeExternalUrl && (
              <a
                href={officeExternalUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                aria-label="Mở trong tab mới"
                title="Mở trong tab mới"
                className="inline-flex size-8 items-center justify-center rounded-ui-control text-ink-2 transition-colors hover:bg-surface-3 hover:text-ink"
              >
                <Icons.ArrowUpRight size={16} />
              </a>
            )}

            {onOpenFullScreen && (
              <Button
                variant="primary"
                size="xs"
                onClick={onOpenFullScreen}
                leftIcon={<Icons.ArrowsPointingOut size={13} />}
              >
                <span className="hidden sm:inline">Toàn màn hình</span>
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="relative min-h-0 flex-1">
        {isIframeLoading && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-surface/95 text-ink-2"
          >
            <Icons.Refresh size={22} className="animate-spin text-accent-strong" />
            <p className="px-4 text-center text-sm">
              Đang tải bản xem trước qua{" "}
              {activeEngine === "office" ? "Office Online" : "Google Viewer"}…
            </p>
          </div>
        )}

        {showSlowHint && isIframeLoading && (
          <div className="absolute bottom-3 left-1/2 z-20 flex w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2 flex-wrap items-center justify-between gap-2 rounded-ui-card border border-hairline bg-surface px-4 py-2.5 shadow-elev-2">
            <span className="text-xs text-ink-2">
              Bản xem trước tải hơi lâu. Bạn có thể chuyển trình xem khác:
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="primary"
                size="xs"
                onClick={() => onSwitchEngine(alternateEngine)}
              >
                Dùng {alternateEngine === "google" ? "Google Viewer" : "Office Online"}
              </Button>
              <Button variant="outline" size="xs" onClick={onReload}>
                Tải lại
              </Button>
              {onDownload && (
                <Button variant="outline" size="xs" onClick={onDownload}>
                  Tải xuống
                </Button>
              )}
            </div>
          </div>
        )}

        <iframe
          key={iframeKey}
          src={officeViewerUrl}
          title={fileName}
          className="size-full border-0 bg-canvas"
          onLoad={onIframeLoad}
        />
      </div>
    </div>
  );
};
