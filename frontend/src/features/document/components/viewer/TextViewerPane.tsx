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
    <div className="w-full h-full relative flex flex-col bg-[var(--bg-surface)] border border-[var(--rule)] rounded-xl overflow-hidden shadow-sm">
      <div className="shrink-0 px-4 py-2.5 border-b border-[var(--rule)] bg-[var(--bg-surface-2)] flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-wider">
          Nội dung tệp .{ext}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCopyText}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--rule)] text-xs font-medium text-[var(--ink-2)] hover:text-[var(--ink-1)] transition-[transform,background-color,border-color,color,opacity,box-shadow]"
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
              className="flex items-center gap-1.5 px-2.5 py-1 bg-[var(--primary)] text-white rounded-lg text-xs font-semibold hover:opacity-90 transition-[transform,background-color,border-color,color,opacity,box-shadow]"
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
};
