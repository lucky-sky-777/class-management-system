import React from "react";
import { Check, Copy, Maximize2 } from "lucide-react";

interface TextViewerPaneProps {
  ext: string;
  textContent: string;
  copiedText: boolean;
  mode: "inline" | "fullscreen";
  onCopyText: () => void;
  onOpenFullScreen?: () => void;
}

export const TextViewerPane: React.FC<TextViewerPaneProps> = ({
  ext,
  textContent,
  copiedText,
  mode,
  onCopyText,
  onOpenFullScreen,
}) => {
  return (
    <div className="w-full h-full relative flex flex-col bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-lg)] overflow-hidden">
      <div className="shrink-0 px-3 sm:px-4 py-2 border-b border-[var(--rule)] bg-[var(--bg-surface-2)] flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-wider font-mono">
          .{ext || "txt"}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCopyText}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--r-sm)] bg-[var(--bg-surface)] border border-[var(--rule-md)] text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--ink-1)] transition-[color,border-color] duration-140"
          >
            {copiedText ? (
              <>
                <Check size={13} className="text-[var(--green)]" aria-hidden="true" />
                <span>Đã sao chép</span>
              </>
            ) : (
              <>
                <Copy size={13} aria-hidden="true" />
                <span className="hidden xs:inline">Sao chép nội dung</span>
                <span className="xs:hidden">Sao chép</span>
              </>
            )}
          </button>
          {mode === "inline" && onOpenFullScreen && (
            <button
              type="button"
              onClick={onOpenFullScreen}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[var(--primary-solid)] hover:bg-[var(--primary-solid-hover)] text-white rounded-[var(--r-sm)] text-xs font-semibold transition-[background-color] duration-140"
            >
              <Maximize2 size={13} aria-hidden="true" />
              <span className="hidden sm:inline">Toàn màn hình</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 sm:p-6 bg-[var(--bg-surface)] custom-scrollbar">
        <pre className="max-w-4xl mx-auto whitespace-pre-wrap break-words font-mono text-xs sm:text-sm leading-relaxed text-[var(--ink-1)] border-0 bg-transparent p-0">
          {textContent || "(Tệp trống)"}
        </pre>
      </div>
    </div>
  );
};
