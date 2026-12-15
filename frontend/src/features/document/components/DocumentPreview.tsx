// src/features/document/components/DocumentPreview.tsx
import React from "react";
import { Heart, Loader2, Maximize2 } from "lucide-react";
import type { FileItem } from "@/features/document/types";
import { classDocumentsAPI } from "@/features/document/api";
import { DocumentContentViewer } from "@/features/document/components/DocumentContentViewer";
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
  const ext = normalizeExtension(file.fileExtension);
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
    } catch (err) {
      console.error("Lỗi tải xuống tài liệu:", err);
      alert("Không thể tải tài liệu về máy.");
    }
  };

  const canPreview = isPreviewableExtension(ext);

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-[var(--ink-1)] break-words">
            {file.name}
          </h2>
          <p className="text-sm text-[var(--ink-3)] mt-1 flex flex-wrap items-center gap-2">
            <span>{file.uploader || "Đang tải..."}</span>
            {file.uploadDate && (
              <>
                <span>•</span>
                <span>{file.uploadDate}</span>
              </>
            )}
            {file.size && file.size !== "--" && (
              <>
                <span>•</span>
                <span>{file.size}</span>
              </>
            )}
          </p>
        </div>

        {/* Nhóm nút góc phải */}
        <div className="flex items-center gap-2.5 shrink-0">
          {canPreview && !isResolvingPlaceholder && (
            <button
              type="button"
              onClick={onOpenFullScreen}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--rule)] text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--primary)] hover:border-[var(--primary)]/50 transition-all shadow-sm active:scale-95"
              title="Mở toàn màn hình"
            >
              <Maximize2 size={14} /> Toàn màn hình
            </button>
          )}

          {onToggleLike && (
            <button
              type="button"
              disabled={isLiking}
              onClick={() => onToggleLike(file.id)}
              className={`p-2 rounded-full transition-all active:scale-95 border ${
                isLiking ? "opacity-60 cursor-not-allowed" : ""
              } ${
                file.isLiked
                  ? "bg-red-50 border-red-100 text-red-500 shadow-sm"
                  : "bg-[var(--bg-surface)] border-[var(--rule)] text-[var(--ink-3)] hover:text-red-500 hover:bg-red-50 hover:border-red-100 shadow-sm"
              }`}
              title={file.isLiked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
            >
              <Heart size={18} className={file.isLiked ? "fill-current" : ""} />
            </button>
          )}

          {ext && (
            <span
              className={`px-3 py-1.5 text-xs font-bold rounded-full uppercase tracking-wider border ${getFileBadgeStyle(ext)}`}
            >
              {ext}
            </span>
          )}
        </div>
      </div>

      {/* Vùng hiển thị xem trước */}
      <div className="h-[540px] lg:h-[620px] w-full bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-2xl overflow-hidden relative">
        {isResolvingPlaceholder ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3">
            <Loader2 className="animate-spin text-[var(--primary)]" size={32} />
            <p className="text-xs text-[var(--ink-3)]">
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
