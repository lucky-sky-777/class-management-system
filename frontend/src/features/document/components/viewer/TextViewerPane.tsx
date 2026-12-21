import React from "react";
import { Icons } from "@shared/components/icons";
import { Button } from "@shared/components/ui";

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
    <div className="relative flex size-full flex-col overflow-hidden rounded-ui-card bg-surface">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-hairline bg-canvas-subtle px-4 py-2">
        <span className="font-mono text-xs font-medium text-ink-2">
          .{ext || "txt"}
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="xs"
            onClick={onCopyText}
            leftIcon={
              copiedText ? (
                <Icons.Check size={14} className="text-success-text" />
              ) : (
                <Icons.Clipboard size={14} />
              )
            }
          >
            {copiedText ? "Đã sao chép" : "Sao chép"}
          </Button>
          {mode === "inline" && onOpenFullScreen && (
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

      <div className="custom-scrollbar flex-1 overflow-auto bg-surface p-4 sm:p-6">
        <pre className="mx-auto max-w-4xl whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-ink">
          {textContent || "(Tệp trống)"}
        </pre>
      </div>
    </div>
  );
};
