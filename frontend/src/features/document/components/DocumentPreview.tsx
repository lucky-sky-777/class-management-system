import React from "react";
import * as Icons from "@/components/lg/icons";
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
          <h2 className="break-words text-lg font-semibold text-ink">
            {file.name}
          </h2>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-3">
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
              leftIcon={<Icons.ArrowsPointingOut size={14} />}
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
              aria-label={
                file.isLiked ? "Bỏ yêu thích tài liệu" : "Yêu thích tài liệu"
              }
              title={file.isLiked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
              className={`cm-hit grid size-8 cursor-pointer place-items-center rounded-lg border border-hairline-strong bg-surface transition-colors duration-fast disabled:opacity-40 ${
                file.isLiked
                  ? "text-danger-text hover:bg-danger/10"
                  : "text-ink-2 hover:bg-surface-2 hover:text-ink"
              }`}
            >
              {file.isLiked ? (
                <Icons.HeartFilled size={16} />
              ) : (
                <Icons.Heart size={16} />
              )}
            </button>
          )}

          {ext && <Badge variant="neutral">{ext.toUpperCase()}</Badge>}
        </div>
      </div>

      <Card className="relative h-96 bg-surface-2 sm:h-[32rem] lg:h-[38rem]">
        {isResolvingPlaceholder ? (
          <div
            role="status"
            className="flex size-full flex-col items-center justify-center gap-3 text-ink-2"
          >
            <Icons.Refresh size={20} className="animate-spin" />
            <p className="text-xs font-medium">Đang tải thông tin tài liệu…</p>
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
