import React from "react";
import { Heart, Loader2, Maximize2 } from "lucide-react";
import type { FileItem } from "@/features/document/types";
import { classDocumentsAPI } from "@/features/document/api";
import { DocumentContentViewer } from "@/features/document/components/DocumentContentViewer";
import {
  isPreviewableExtension,
  normalizeExtension,
} from "@/features/document/utils/documentPreviewUtils";
import { Badge } from "@shared/components/ui/Badge";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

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
  const ext = normalizeExtension(file.fileExtension);
  const showToast = useToastStore((state) => state.showToast);
  const isResolvingPlaceholder =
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
    } catch {
      showToast("Không thể tải tài liệu về máy.", ToastType.ERROR);
    }
  };

  const canPreview = isPreviewableExtension(ext);

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="min-w-0">
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink-1)] break-words leading-snug">
            {file.name}
          </h2>
          <p className="text-[13px] text-[var(--ink-3)] mt-1 flex flex-wrap items-center gap-1.5 tabular-nums">
            <span>{file.uploader || "Thành viên"}</span>
            {file.uploadDate ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{file.uploadDate}</span>
              </>
            ) : null}
            {file.size && file.size !== "--" ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{file.size}</span>
              </>
            ) : null}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {canPreview && !isResolvingPlaceholder ? (
            <button
              type="button"
              onClick={onOpenFullScreen}
              className="hidden sm:inline-flex btn-ui btn-ui-secondary btn-ui-sm"
              title="Mở toàn màn hình"
            >
              <Maximize2 size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>Toàn màn hình</span>
            </button>
          ) : null}

          {onToggleLike ? (
            <button
              type="button"
              disabled={isLiking}
              onClick={() => onToggleLike(file.id)}
              aria-label={file.isLiked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
              aria-pressed={Boolean(file.isLiked)}
              className={`w-8 h-8 rounded-[8px] flex items-center justify-center border transition-colors ${
                isLiking ? "opacity-60 cursor-not-allowed" : ""
              } ${
                file.isLiked
                  ? "bg-[var(--red-fill)] border-[var(--red-border)] text-[var(--red-text)]"
                  : "bg-[var(--bg-surface)] border-[var(--rule-md)] text-[var(--ink-3)] hover:text-[var(--red-text)] hover:border-[var(--red-border)]"
              }`}
              title={file.isLiked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
            >
              <Heart
                size={15}
                strokeWidth={1.75}
                className={file.isLiked ? "fill-current" : ""}
              />
            </button>
          ) : null}

          {ext ? <Badge tone="neutral">{ext.toUpperCase()}</Badge> : null}
        </div>
      </div>

      <div className="h-[540px] lg:h-[620px] w-full bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-card)] overflow-hidden relative">
        {isResolvingPlaceholder ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2.5">
            <Loader2
              className="animate-spin text-[var(--ink-3)]"
              size={24}
              aria-hidden="true"
            />
            <p className="text-[12px] text-[var(--ink-3)]">
              Đang tải thông tin tài liệu...
            </p>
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
      </div>
    </div>
  );
};
