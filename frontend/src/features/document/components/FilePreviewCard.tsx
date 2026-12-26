import React, { useState, useRef, useEffect } from "react";
import { Icons, DocumentIcon } from "@shared/components/icons";
import { cn } from "@/lib/cn";
import { Badge, Button } from "@/components/lg";
import { Card, ConfirmModal } from "@shared/components/ui";
import { classDocumentsAPI } from "@/features/document/api";
import type { FileItem } from "@/features/document/types";

interface FilePreviewCardProps {
  file: FileItem;
  viewMode?: "grid" | "list";
  onClick: () => void;
  onEdit?: (id: string | number, newName: string) => void;
  onDelete?: (id: string | number) => void;
  onRetry?: (id: string | number) => Promise<void>;
  onToggleLike?: (id: string | number) => void;
}

export const FilePreviewCard: React.FC<FilePreviewCardProps> = ({
  file,
  viewMode = "grid",
  onClick,
  onDelete,
  onRetry,
  onEdit,
  onToggleLike,
}) => {
  const fileFields = file as FileItem & {
    fileName?: string;
    created_at?: string;
    creator_display_name?: string;
    fileType?: string;
    is_bookmarked?: boolean;
    embedding_status?: string;
  };
  const fileName = file.name || fileFields.fileName || "Tài liệu không tên";
  const uploadDate = file.uploadDate || fileFields.created_at || "";
  const uploader = file.uploader || fileFields.creator_display_name || "";
  const rawExt = (
    file.fileExtension ||
    fileFields.fileType ||
    (fileName.includes(".") ? fileName.split(".").pop() : "") ||
    ""
  )
    .replace(".", "")
    .toUpperCase();

  const isList = viewMode === "list";
  const [isRetrying, setIsRetrying] = useState(false);
  const retryButton = file.status === "ERROR" && onRetry && (
    <Button
      type="button"
      size="xs"
      variant="secondary"
      className="z-10 min-h-9"
      aria-label={`Thử lại ${fileName}`}
      disabled={isRetrying}
      onClick={async () => {
        setIsRetrying(true);
        try {
          await onRetry(file.id);
        } finally {
          setIsRetrying(false);
        }
      }}
    >
      {isRetrying ? "Đang gửi…" : "Thử lại"}
    </Button>
  );
  const embeddingStatus = file.embeddingStatus ?? fileFields.embedding_status;
  const statusBadge = file.status === "ERROR" ? (
    <Badge tone="danger">Xử lý lỗi</Badge>
  ) : file.status === "UPLOADING" ? (
    <Badge tone="info">Đang xử lý</Badge>
  ) : embeddingStatus === "PENDING" ? (
    <span title="Bạn đã có thể xem và tải tài liệu. Trợ lý AI sẽ sẵn sàng sau ít phút.">
      <Badge tone="warning">AI đang đọc</Badge>
    </span>
  ) : null;

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(fileName);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const serverLiked = Boolean(
    file.isLiked ?? fileFields.is_bookmarked ?? false,
  );
  const likedKey = `${file.id}:${serverLiked}`;
  const [likedOverride, setLikedOverride] = useState<{
    key: string;
    value: boolean;
  } | null>(null);
  const isLiked =
    likedOverride?.key === likedKey ? likedOverride.value : serverLiked;
  const [isLiking, setIsLiking] = useState(false);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      const val = inputRef.current.value;
      const dotIndex = val.lastIndexOf(".");
      if (dotIndex > 0) {
        inputRef.current.setSelectionRange(0, dotIndex);
      } else {
        inputRef.current.select();
      }
    }
  }, [isEditing]);

  const handleStartEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditName(fileName);
    setIsEditing(true);
  };

  const handleSave = () => {
    const trimmed = editName.trim();
    if (trimmed && trimmed !== fileName) {
      onEdit?.(file.id, trimmed);
    } else {
      setEditName(fileName);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSave();
    else if (e.key === "Escape") {
      setEditName(fileName);
      setIsEditing(false);
    }
  };

  const handleLikeClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isLiking) return;

    const prevLiked = isLiked;
    setLikedOverride({ key: likedKey, value: !prevLiked });
    setIsLiking(true);

    try {
      if (onToggleLike) {
        await Promise.resolve(onToggleLike(file.id));
      } else {
        await classDocumentsAPI.toggleBookmark(file.id);
      }
    } catch (error) {
      setLikedOverride({ key: likedKey, value: prevLiked });
      console.error("Lỗi yêu thích tài liệu:", error);
    } finally {
      setIsLiking(false);
    }
  };

  const actions = !isEditing && (
    <div className="relative z-10 flex shrink-0 items-center gap-0.5">
      {onEdit && (
        <button
          type="button"
          onClick={handleStartEdit}
          aria-label={`Đổi tên ${fileName}`}
          title="Đổi tên"
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-ui-control text-ink-3 opacity-100 transition-all hover:bg-canvas-subtle hover:text-ink lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100"
        >
          <Icons.Edit size={15} />
        </button>
      )}

      {onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsConfirmDeleteOpen(true);
          }}
          aria-label={`Xóa ${fileName}`}
          title="Xóa tệp"
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-ui-control text-ink-3 opacity-100 transition-all hover:bg-danger/[0.12] hover:text-danger-text lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100"
        >
          <Icons.Trash size={15} />
        </button>
      )}

      <button
        type="button"
        disabled={isLiking}
        onClick={handleLikeClick}
        aria-pressed={isLiked}
        aria-label={isLiked ? `Bỏ lưu ${fileName}` : `Lưu ${fileName}`}
        title={isLiked ? "Bỏ lưu" : "Lưu tài liệu"}
        className={cn(
          "inline-flex size-7 cursor-pointer items-center justify-center rounded-ui-control transition-all hover:bg-canvas-subtle",
          isLiked
            ? "text-accent-strong opacity-100"
            : "text-ink-3 opacity-100 hover:text-accent-strong lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100",
        )}
      >
        {isLiked ? <Icons.BookmarkFilled size={15} /> : <Icons.Bookmark size={15} />}
      </button>
    </div>
  );

  const deleteModal = (
    <ConfirmModal
      isOpen={isConfirmDeleteOpen}
      onClose={() => setIsConfirmDeleteOpen(false)}
      onConfirm={() => {
        setIsConfirmDeleteOpen(false);
        onDelete?.(file.id);
      }}
      variant="danger"
      title="Xóa tài liệu?"
      description={
        <>
          Bạn có chắc chắn muốn xóa{" "}
          <strong className="break-all font-semibold text-ink">“{fileName}”</strong>{" "}
          không? Hành động này không thể hoàn tác.
        </>
      }
      confirmText="Xóa tệp"
    />
  );

  if (isList) {
    return (
      <>
        <div
          className={cn(
            "group relative flex w-full items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-canvas-subtle",
            isEditing && "bg-accent/[0.1]",
          )}
        >
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="grid size-9 shrink-0 place-items-center rounded-ui-control border border-hairline bg-canvas-subtle">
              <DocumentIcon
                extension={file.fileExtension || fileFields.fileType || ""}
                size={19}
              />
            </div>

            {isEditing ? (
              <input
                ref={inputRef}
                value={editName}
                aria-label="Tên tệp mới"
                onChange={(e) => setEditName(e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleKeyDown}
                onClick={(e) => e.stopPropagation()}
                className="relative z-10 h-8 w-full max-w-md rounded-ui-control border border-accent-strong bg-surface px-2 text-ui-body text-ink outline-none ring-2 ring-accent-strong/20"
              />
            ) : (
              <div className={cn("flex min-w-0 flex-1 gap-2", retryButton ? "flex-col items-start" : "items-center")}>
                <button
                  type="button"
                  onClick={onClick}
                  title={fileName}
                  className="max-w-full cursor-pointer truncate text-left text-ui-body font-semibold text-ink after:absolute after:inset-0 after:content-[''] group-hover:text-accent-strong"
                >
                  {fileName}
                </button>
                {retryButton ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {statusBadge}
                    {retryButton}
                  </div>
                ) : statusBadge ?? (rawExt && (
                  <span className="hidden shrink-0 md:inline-flex">
                    <Badge>{rawExt}</Badge>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden items-center gap-2 text-ui-caption text-ink-2 sm:flex">
              {uploader && <span className="max-w-36 truncate">{uploader}</span>}
              {uploadDate && uploader && <span aria-hidden="true">·</span>}
              {uploadDate && <span className="shrink-0 tabular-nums">{uploadDate}</span>}
            </div>
            {actions}
          </div>
        </div>
        {deleteModal}
      </>
    );
  }

  return (
    <>
      <Card
        as="article"
        interactive
        className={cn(
          "group relative flex w-full flex-col justify-between gap-4 p-4",
          isEditing && "border-accent-strong ring-2 ring-accent-strong/20",
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="grid size-10 shrink-0 place-items-center rounded-ui-control border border-hairline bg-canvas-subtle">
              <DocumentIcon
                extension={file.fileExtension || fileFields.fileType || ""}
                size={21}
              />
            </div>
            {statusBadge ?? (rawExt && <Badge>{rawExt}</Badge>)}
          </div>

          {actions}
        </div>

        <div className="min-w-0 space-y-2.5">
          {isEditing ? (
            <input
              ref={inputRef}
              value={editName}
              aria-label="Tên tệp mới"
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 h-8 w-full rounded-ui-control border border-accent-strong bg-surface px-2 text-ui-body text-ink outline-none ring-2 ring-accent-strong/20"
            />
          ) : (
            <h3 className="line-clamp-1 text-ui-body font-semibold text-ink">
              <button
                type="button"
                onClick={onClick}
                title={fileName}
                className="w-full cursor-pointer truncate text-left after:absolute after:inset-0 after:rounded-ui-card after:content-[''] group-hover:text-accent-strong"
              >
                {fileName}
              </button>
            </h3>
          )}

          {retryButton}
          <div className="flex items-center justify-between gap-2 border-t border-hairline pt-2.5 text-ui-caption text-ink-2">
            <span className="truncate">{uploader || "Thành viên"}</span>
            {uploadDate && (
              <span className="shrink-0 tabular-nums">{uploadDate}</span>
            )}
          </div>
        </div>
      </Card>
      {deleteModal}
    </>
  );
};
