import React from "react";
import { Heart, Loader2, Maximize2 } from "lucide-react";
import type { FileItem } from "@/features/document/types";
import { classDocumentsAPI } from "@/features/document/api";
import { DocumentContentViewer } from "@/features/document/components/DocumentContentViewer";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import {
  getFileBadgeStyle,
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
    <div className="flex-1 flex flex-col min-w-0">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg sm:text-xl font-bold text-[var(--ink-1)] break-words leading-snug">
            {file.name}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--ink-3)] mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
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

        <div className="flex items-center gap-2 shrink-0">
          {canPreview && !isResolvingPlaceholder && (
            <button
              type="button"
              onClick={onOpenFullScreen}
              title="Mở toàn màn hình"
              aria-label="Mở toàn màn hình"
              className="hidden sm:inline-flex items-center gap-1.5 h-8 px-3 rounded-[var(--r-md)] bg-[var(--bg-surface)] border border-[var(--rule-md)] text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--primary)] hover:border-[var(--primary-border)] transition-[color,border-color,transform] duration-140 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              <Maximize2 size={14} aria-hidden="true" />
              <span>Toàn màn hình</span>
            </button>
          )}

          {onToggleLike && (
            <button
              type="button"
              disabled={isLiking}
              onClick={() => onToggleLike(file.id)}
              aria-pressed={Boolean(file.isLiked)}
              aria-label={file.isLiked ? "Bỏ yêu thích tài liệu" : "Yêu thích tài liệu"}
              title={file.isLiked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
              className={[
                "h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-md)] border transition-[background-color,border-color,color,transform] duration-140 active:scale-[0.95] disabled:opacity-55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
                file.isLiked
                  ? "bg-[var(--red-fill)] border-[var(--red-border)] text-[var(--red-text)]"
                  : "bg-[var(--bg-surface)] border-[var(--rule-md)] text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] hover:border-[var(--red-border)]",
              ].join(" ")}
            >
              <Heart size={16} className={file.isLiked ? "fill-current" : ""} aria-hidden="true" />
            </button>
          )}

          {ext && (
            <span
              className={`px-2.5 py-1 text-[11px] font-bold rounded-[var(--r-sm)] uppercase tracking-wider border shrink-0 ${getFileBadgeStyle(ext)}`}
            >
              {ext}
            </span>
          )}
        </div>
      </div>

      <div className="h-[400px] sm:h-[520px] lg:h-[600px] w-full bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-xl)] overflow-hidden relative">
        {isResolvingPlaceholder ? (
          <div role="status" className="w-full h-full flex flex-col items-center justify-center gap-3">
            <Loader2 className="animate-spin text-[var(--primary)]" size={28} aria-hidden="true" />
            <p className="text-xs text-[var(--ink-3)]">Đang tải thông tin tài liệu…</p>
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
