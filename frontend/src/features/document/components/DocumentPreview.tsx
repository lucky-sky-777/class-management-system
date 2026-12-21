import React from "react";
import { Icons } from "@shared/components/icons";
import type { FileItem } from "@/features/document/types";
import { classDocumentsAPI } from "@/features/document/api";
import { DocumentContentViewer } from "@/features/document/components/DocumentContentViewer";
import { Badge, Button, Card } from "@shared/components/ui";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import {
  isPreviewableExtension,
  normalizeExtension,
} from "@/features/document/utils/documentPreviewUtils";
import { cn } from "@/lib/cn";

interface DocumentPreviewProps {
  file: FileItem;
  directoryId?: string | number;
  onOpenFullScreen: () => void;
  onToggleLike?: (id: string | number) => void;
  isLiking?: boolean;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  file,
  onOpenFullScreen,
  onToggleLike,
  isLiking = false,
}) => {
  const showToast = useToastStore((state) => state.showToast);
  const ext = normalizeExtension(file.fileExtension);
  const isResolvingPlaceholder =
    file.name === "Đang tải thông tin tài liệu…" ||
    file.name === "Đang tải tài liệu…" ||
    file.name === "Đang tải thông tin tài liệu..." ||
    file.name === "Đang tải tài liệu...";

  const handleDownload = async () => {
    if (!file?.id) return;
    try {
      const blob = await classDocumentsAPI.downloadFile(file.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name || `document-${file.id}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Lỗi tải xuống tài liệu:", err);
      showToast("Không thể tải tài liệu về máy.", ToastType.ERROR);
    }
  };

  const canPreview = isPreviewableExtension(ext);

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="break-words text-lg font-semibold tracking-tight text-ink">
              {file.name}
            </h2>
            {ext && <Badge variant="neutral">{ext.toUpperCase()}</Badge>}
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-2">
            <span>{file.uploader || "Đang tải…"}</span>
            {file.uploadDate && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{file.uploadDate}</span>
              </>
            )}
            {file.size && file.size !== "--" && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{file.size}</span>
              </>
            )}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {canPreview && !isResolvingPlaceholder && (
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenFullScreen}
              title="Mở toàn màn hình"
              leftIcon={<Icons.ArrowsPointingOut size={15} />}
              className="hidden sm:inline-flex"
            >
              Toàn màn hình
            </Button>
          )}

          {onToggleLike && (
            <button
              type="button"
              disabled={isLiking}
              onClick={() => onToggleLike(file.id)}
              aria-pressed={Boolean(file.isLiked)}
              aria-label={file.isLiked ? "Bỏ lưu tài liệu" : "Lưu tài liệu"}
              title={file.isLiked ? "Bỏ lưu" : "Lưu tài liệu"}
              className={cn(
                "inline-flex size-8 cursor-pointer items-center justify-center rounded-ui-control border border-hairline bg-surface transition-colors hover:bg-canvas-subtle disabled:opacity-40",
                file.isLiked ? "text-accent-strong" : "text-ink-2 hover:text-ink",
              )}
            >
              {file.isLiked ? (
                <Icons.BookmarkFilled size={16} />
              ) : (
                <Icons.Bookmark size={16} />
              )}
            </button>
          )}
        </div>
      </div>

      <Card
        as="div"
        className="relative h-96 w-full overflow-hidden bg-canvas-subtle sm:h-[32rem] lg:h-[38rem]"
      >
        {isResolvingPlaceholder ? (
          <div role="status" className="flex size-full flex-col items-center justify-center gap-3 text-ink-2">
            <Icons.Refresh size={22} className="animate-spin text-accent-strong" />
            <p className="text-sm">Đang tải thông tin tài liệu…</p>
          </div>
        ) : (
          <DocumentContentViewer
            documentId={file.id}
            fileName={file.name}
            fileExtension={ext}
            mode="inline"
            onOpenFullScreen={canPreview ? onOpenFullScreen : undefined}
            onDownload={handleDownload}
          />
        )}
      </Card>
    </div>
  );
};
