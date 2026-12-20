import React, { useEffect, useState } from "react";
import { Badge, Button, Icons, UICard } from "@/components/lg";
import { useParams } from "react-router-dom";
import type { FileItem } from "@/features/document/types";
import { classDocumentsAPI } from "@/features/document/api";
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
        setError("Không thể tải tài liệu.");
        setIsLoading(false);
      });

    return () => {
      isCancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [classId, file?.id, targetDirectoryId]);

  const ext = file.fileExtension?.toLowerCase().replace(".", "") || "";

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-ui-title-2 text-ink">{file.name}</h2>
          <p className="mt-0.5 text-ui-callout text-ink-2">
            {[file.uploader || "Đang tải...", file.uploadDate]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {onToggleLike && (
            <Button
              type="button"
              variant="secondary"
              size="icon-ui"
              disabled={isLiking}
              onClick={() => onToggleLike(file.id)}
              aria-label={file.isLiked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
              className={cn(file.isLiked && "text-danger-text")}
            >
              {file.isLiked ? (
                <Icons.HeartFilled size={16} />
              ) : (
                <Icons.Heart size={16} />
              )}
            </Button>
          )}

          {ext && (
            <Badge tone="neutral" dot={false}>
              {ext.toUpperCase()}
            </Badge>
          )}
        </div>
      </div>

      <UICard
        padded={false}
        className="relative flex min-h-[28rem] flex-1 flex-col items-center justify-center overflow-hidden bg-surface-2 p-2 lg:min-h-[35rem]"
      >
        {isLoading ? (
          <div className="flex flex-col items-center gap-2.5 text-ink-2">
            <div className="size-6 animate-spin rounded-pill border-2 border-hairline-strong border-t-accent-strong" />
            <p className="text-ui-callout">Đang tải tài liệu...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-2 p-6 text-center">
            <Icons.Document size={36} className="text-ink-3" />
            <p className="text-ui-callout text-danger-text">{error}</p>
          </div>
        ) : blobUrl && ext === "pdf" ? (
          <div className="relative size-full flex-1">
            <div className="absolute right-3 top-3 z-raised">
              <Button
                type="button"
                variant="glass"
                size="xs"
                onClick={onOpenFullScreen}
              >
                <Icons.Expand size={14} />
                Toàn màn hình
              </Button>
            </div>
            <iframe
              src={blobUrl}
              className="h-[32.5rem] w-full rounded-ui-control border-0 bg-white"
              title={file.name}
            />
          </div>
        ) : blobUrl && ["png", "jpg", "jpeg", "webp"].includes(ext) ? (
          <div className="relative flex size-full items-center justify-center">
            <img
              src={blobUrl}
              alt={file.name}
              className="max-h-[32.5rem] max-w-full rounded-ui-control object-contain"
            />
            <div className="absolute right-3 top-3 z-raised">
              <Button
                type="button"
                variant="glass"
                size="xs"
                onClick={onOpenFullScreen}
              >
                <Icons.Expand size={14} />
                Toàn màn hình
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 p-6 text-center">
            <div className="grid size-14 place-items-center rounded-ui-card border border-hairline bg-surface text-ink-2">
              <Icons.Document size={28} />
            </div>
            <div>
              <p className="text-ui-headline text-ink">
                Định dạng {ext ? ext.toUpperCase() : "này"} không hỗ trợ xem trực tiếp
              </p>
              <p className="mt-0.5 text-ui-callout text-ink-2">
                Vui lòng tải về máy để mở bằng ứng dụng tương thích.
              </p>
            </div>
            {blobUrl && (
              <Button
                type="button"
                variant="accent"
                size="ui"
                onClick={() => {
                  const link = document.createElement("a");
                  link.href = blobUrl;
                  link.download = file.name;
                  document.body.appendChild(link);
                  link.click();
                  link.remove();
                }}
              >
                <Icons.Download size={16} />
                Tải file về máy
              </Button>
            )}
          </div>
        )}
      </UICard>
    </div>
  );
};
