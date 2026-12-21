import React, { useState, useRef, useEffect } from "react";
import { Badge, Icons } from "@/components/lg";
import { cn } from "@/lib/cn";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";
import { ConfirmModal } from "@shared/components/ui";
import { classDocumentsAPI } from "@/features/document/api";
import type { FileItem } from "@/features/document/types";

interface FilePreviewCardProps {
  file: FileItem;
  viewMode?: "grid" | "list";
  onClick: () => void;
  onEdit?: (id: string | number, newName: string) => void;
  onDelete?: (id: string | number) => void;
  onToggleLike?: (id: string | number) => void;
}

export const FilePreviewCard: React.FC<FilePreviewCardProps> = ({
  file,
  viewMode = "grid",
  onClick,
  onDelete,
  onEdit,
  onToggleLike,
}) => {
  const fileFields = file as FileItem & {
    fileName?: string;
    created_at?: string;
    creator_display_name?: string;
    fileType?: string;
    is_bookmarked?: boolean;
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
    <div className="relative z-raised flex shrink-0 items-center gap-0.5">
      {onEdit && (
        <button
          type="button"
          onClick={handleStartEdit}
          aria-label={`Đổi tên ${fileName}`}
          title="Đổi tên"
          className="lg-toolbar__btn lg-hit text-ink-2 opacity-100 hover:text-ink lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100"
        >
          <Icons.Edit size={16} />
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
          className="lg-toolbar__btn lg-hit text-ink-2 opacity-100 hover:text-danger-text lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100"
        >
          <Icons.Trash size={16} />
        </button>
      )}

      <button
        type="button"
        disabled={isLiking}
        onClick={handleLikeClick}
        aria-pressed={isLiked}
        aria-label={isLiked ? `Bỏ yêu thích ${fileName}` : `Yêu thích ${fileName}`}
        title={isLiked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
        className={cn(
          "lg-toolbar__btn lg-hit",
          isLiked
            ? "text-danger-text opacity-100"
            : "text-ink-2 opacity-100 hover:text-danger-text lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100",
        )}
      >
        {isLiked ? <Icons.HeartFilled size={16} /> : <Icons.Heart size={16} />}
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
          <strong className="break-all font-medium text-ink">“{fileName}”</strong>{" "}
          không? Hành động này không thể hoàn tác.
        </>
      }
      confirmText="Xóa tệp"
    />
  );

  if (isList) {
    return (
      <>
        <article
          className={cn(
            "group relative flex w-full items-center justify-between gap-3 rounded-ui-card border border-hairline bg-surface px-4 py-2.5 transition-colors duration-fast hover:border-hairline-strong hover:bg-canvas-subtle",
            isEditing && "border-accent-strong ring-1 ring-accent-strong",
          )}
        >
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="grid size-9 shrink-0 place-items-center rounded-ui-control bg-surface-2">
              <DocumentIcon
                extension={file.fileExtension || fileFields.fileType || ""}
                size={20}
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
                className="lg-ui-input relative z-raised max-w-md"
              />
            ) : (
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <button
                  type="button"
                  onClick={onClick}
                  title={fileName}
                  className="truncate text-left text-ui-headline text-ink after:absolute after:inset-0 after:rounded-ui-card after:content-[''] group-hover:text-accent-strong"
                >
                  {fileName}
                </button>
                {rawExt && (
                  <span className="hidden shrink-0 md:inline-flex">
                    <Badge dot={false}>{rawExt}</Badge>
                  </span>
                )}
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
        </article>
        {deleteModal}
      </>
    );
  }

  return (
    <>
      <article
        className={cn(
          "group relative flex w-full flex-col justify-between gap-4 rounded-ui-card border border-hairline bg-surface p-4 transition-colors duration-fast hover:border-hairline-strong",
          isEditing && "border-accent-strong ring-1 ring-accent-strong",
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="grid size-10 shrink-0 place-items-center rounded-ui-control bg-surface-2">
              <DocumentIcon
                extension={file.fileExtension || fileFields.fileType || ""}
                size={22}
              />
            </div>
            {rawExt && <Badge dot={false}>{rawExt}</Badge>}
          </div>

          {actions}
        </div>

        <div className="min-w-0 space-y-2">
          {isEditing ? (
            <input
              ref={inputRef}
              value={editName}
              aria-label="Tên tệp mới"
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              onClick={(e) => e.stopPropagation()}
              className="lg-ui-input relative z-raised"
            />
          ) : (
            <h3 className="line-clamp-1 text-ui-headline text-ink">
              <button
                type="button"
                onClick={onClick}
                title={fileName}
                className="w-full truncate text-left after:absolute after:inset-0 after:rounded-ui-card after:content-[''] group-hover:text-accent-strong"
              >
                {fileName}
              </button>
            </h3>
          )}

          <div className="flex items-center justify-between gap-2 border-t border-hairline pt-2 text-ui-caption text-ink-2">
            <span className="truncate">{uploader || "Thành viên"}</span>
            {uploadDate && (
              <span className="shrink-0 tabular-nums">{uploadDate}</span>
            )}
          </div>
        </div>
      </article>
      {deleteModal}
    </>
  );
};
