import React, { useEffect, useState } from "react";
import { Maximize2, FileText, Heart, Loader2, Download } from "lucide-react";
import { useParams } from "react-router-dom";
import type { FileItem } from "@/features/document/types";
import { classDocumentsAPI } from "@/features/document/api";
import { Button } from "@shared/components/Button";

interface DocumentPreviewProps {
  file: FileItem;
  directoryId?: string | number;
  onOpenFullScreen: () => void;
  onToggleLike?: (id: string | number) => void;
  isLiking?: boolean;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  file,
  directoryId: propDirectoryId,
  onOpenFullScreen,
  onToggleLike,
  isLiking = false,
}) => {
  const { classId } = useParams();
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const targetDirectoryId = file.directoryId ?? propDirectoryId;

  useEffect(() => {
    let url: string | null = null;
    let isCancelled = false;

    if (
      !file?.id ||
      !classId ||
      targetDirectoryId === undefined ||
      targetDirectoryId === null
    ) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setBlobUrl(null);
    setError(null);

    classDocumentsAPI
      .getFileBlob(file.id)
      .then(async (blob) => {
        if (isCancelled) return;
        if (blob.type.includes("json")) {
          throw new Error("Lỗi tải file");
        }
        url = URL.createObjectURL(blob);
        setBlobUrl(url);
        setIsLoading(false);
      })
      .catch((err) => {
        if (isCancelled) return;
        console.error("Lỗi:", err);
        setError("Không thể tải xem trước tài liệu.");
        setIsLoading(false);
      });

    return () => {
      isCancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [classId, file?.id, targetDirectoryId]);

  const ext = file.fileExtension?.toLowerCase().replace(".", "") || "";

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg sm:text-xl font-serif font-semibold text-[var(--ink-1)] break-words">
            {file.name}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--ink-3)] mt-1 flex items-center gap-2 flex-wrap tabular-nums">
            <span>{file.uploader || "Đang tải…"}</span>
            {file.uploadDate && (
              <>
                <span aria-hidden="true">·</span>
                <span>{file.uploadDate}</span>
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onToggleLike && (
            <button
              type="button"
              disabled={isLiking}
              onClick={() => onToggleLike(file.id)}
              aria-label={file.isLiked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
              aria-pressed={Boolean(file.isLiked)}
              className={`p-2 rounded-full transition-colors active:scale-95 border min-w-[36px] min-h-[36px] flex items-center justify-center ${
                isLiking ? "opacity-60 cursor-not-allowed" : ""
              } ${
                file.isLiked
                  ? "bg-[var(--red-fill)] border-[var(--red-border)] text-[var(--red)]"
                  : "bg-[var(--bg-surface)] border-[var(--rule-md)] text-[var(--ink-3)] hover:text-[var(--red)] hover:bg-[var(--red-fill)]"
              }`}
              title={file.isLiked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
            >
              <Heart size={16} className={file.isLiked ? "fill-current" : ""} />
            </button>
          )}

          {ext && (
            <span className="pill pill-red uppercase font-mono text-[11px]">
              {ext}
            </span>
          )}
        </div>
      </div>

      {/* Preview Box */}
      <div className="flex-1 min-h-[420px] lg:min-h-[540px] bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-xl)] flex flex-col items-center justify-center relative overflow-hidden p-2 sm:p-3">
        {isLoading ? (
          <div className="flex flex-col items-center gap-2.5">
            <Loader2
              className="animate-spin text-[var(--primary)]"
              size={28}
            />
            <p className="text-xs text-[var(--ink-3)]">Đang tải tài liệu…</p>
          </div>
        ) : error ? (
          <div className="text-center p-6">
            <FileText
              size={36}
              className="text-[var(--ink-4)] mx-auto mb-2"
              aria-hidden="true"
            />
            <p className="text-sm text-[var(--red-text)]">{error}</p>
          </div>
        ) : blobUrl && ext === "pdf" ? (
          <div className="w-full h-full flex flex-col">
            <div className="absolute top-4 right-4 z-10">
              <Button
                variant="secondary"
                size="sm"
                onClick={onOpenFullScreen}
                leftIcon={<Maximize2 size={14} />}
                className="bg-[var(--bg-surface)]/95 backdrop-blur-sm shadow-[var(--shadow-md)]"
              >
                Toàn màn hình
              </Button>
            </div>
            <iframe
              src={blobUrl}
              className="w-full h-[500px] lg:h-[540px] rounded-[var(--r-lg)] border border-[var(--rule)] bg-white"
              title={file.name}
            />
          </div>
        ) : blobUrl && ["png", "jpg", "jpeg", "webp"].includes(ext) ? (
          <div className="w-full h-full flex items-center justify-center relative">
            <img
              src={blobUrl}
              alt={file.name}
              className="max-h-[500px] max-w-full object-contain rounded-[var(--r-lg)]"
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={onOpenFullScreen}
              leftIcon={<Maximize2 size={14} />}
              className="absolute top-3 right-3 bg-[var(--bg-surface)]/95 backdrop-blur-sm shadow-[var(--shadow-md)]"
            >
              Toàn màn hình
            </Button>
          </div>
        ) : (
          <div className="text-center flex flex-col items-center p-6 max-w-sm">
            <div
              className="w-14 h-14 bg-[var(--primary-fill)] border border-[var(--primary-border)] text-[var(--primary-text)] rounded-[var(--r-xl)] flex items-center justify-center mb-4"
              aria-hidden="true"
            >
              <FileText size={26} />
            </div>
            <p className="text-[var(--ink-1)] text-sm font-semibold mb-1">
              Định dạng {ext ? ext.toUpperCase() : "này"} không hỗ trợ xem trực
              tiếp
            </p>
            <p className="text-xs text-[var(--ink-3)] mb-5">
              Vui lòng tải về thiết bị hoặc nhấn “Toàn màn hình” để sử dụng trợ
              lý AI.
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              <Button
                variant="secondary"
                size="sm"
                onClick={onOpenFullScreen}
                leftIcon={<Maximize2 size={14} />}
              >
                Mở trình xem
              </Button>
              {blobUrl && (
                <a
                  href={blobUrl}
                  download={file.name}
                  className="btn btn-primary btn-sm"
                >
                  <Download size={14} aria-hidden="true" /> Tải file về máy
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
