import React, { useState, useRef, useEffect } from "react";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";
import { Badge, ConfirmModal } from "@shared/components/ui";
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
          className="cm-hit grid size-7 cursor-pointer place-items-center rounded-md text-ink-3 opacity-100 hover:bg-surface-2 hover:text-ink lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100"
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
          className="cm-hit grid size-7 cursor-pointer place-items-center rounded-md text-ink-3 opacity-100 hover:bg-danger/10 hover:text-danger-text lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100"
        >
          <Icons.Trash size={15} />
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
          "cm-hit grid size-7 cursor-pointer place-items-center rounded-md",
          isLiked
            ? "text-danger-text opacity-100 hover:bg-danger/10"
            : "text-ink-3 opacity-100 hover:bg-surface-2 hover:text-danger-text lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100",
        )}
      >
        {isLiked ? <Icons.HeartFilled size={15} /> : <Icons.Heart size={15} />}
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
            "group relative grid w-full grid-cols-1 items-center gap-2 px-4 py-3 transition-colors duration-fast hover:bg-surface-2/60 md:grid-cols-12 md:gap-4",
            isEditing && "bg-accent/5",
          )}
        >
          <div className="flex min-w-0 items-center gap-3 md:col-span-6">
            <div className="grid size-8 shrink-0 place-items-center rounded-md bg-surface-2">
              <DocumentIcon
                extension={file.fileExtension || fileFields.fileType || ""}
                size={18}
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
                className="relative z-raised h-8 w-full max-w-md rounded-md border border-accent-strong bg-surface px-2.5 text-sm text-ink outline-none"
              />
            ) : (
              <button
                type="button"
                onClick={onClick}
                title={fileName}
                className="min-w-0 cursor-pointer truncate text-left text-sm font-medium text-ink after:absolute after:inset-0 after:content-[''] group-hover:text-accent-strong"
              >
                {fileName}
              </button>
            )}
          </div>

          <div className="hidden md:col-span-2 md:flex">
            {rawExt ? <Badge variant="neutral">{rawExt}</Badge> : "—"}
          </div>

          <div className="hidden min-w-0 text-xs text-ink-2 md:col-span-2 md:block">
            <span className="block truncate">{uploader || "Thành viên"}</span>
            {uploadDate && (
              <span className="block text-[11px] tabular-nums text-ink-3">
                {uploadDate}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between md:col-span-2 md:justify-end">
            <div className="flex items-center gap-2 text-xs text-ink-3 md:hidden">
              {rawExt && <Badge variant="neutral">{rawExt}</Badge>}
              {uploader && <span className="max-w-28 truncate">{uploader}</span>}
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
      <article
        className={cn(
          "group relative flex w-full flex-col justify-between gap-4 rounded-[10px] border bg-surface p-4 shadow-elev-1 transition-colors duration-fast",
          isEditing
            ? "border-accent-strong ring-2 ring-accent/15"
            : "border-hairline hover:border-hairline-strong hover:shadow-elev-2",
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <div className="grid size-9 shrink-0 place-items-center rounded-md bg-surface-2">
              <DocumentIcon
                extension={file.fileExtension || fileFields.fileType || ""}
                size={20}
              />
            </div>
            {rawExt && <Badge variant="neutral">{rawExt}</Badge>}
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
              className="relative z-raised h-8 w-full rounded-md border border-accent-strong bg-surface px-2.5 text-sm text-ink outline-none"
            />
          ) : (
            <h3 className="line-clamp-1 text-sm font-semibold text-ink">
              <button
                type="button"
                onClick={onClick}
                title={fileName}
                className="w-full cursor-pointer truncate text-left after:absolute after:inset-0 after:rounded-[10px] after:content-[''] group-hover:text-accent-strong"
              >
                {fileName}
              </button>
            </h3>
          )}

          <div className="flex items-center justify-between gap-2 border-t border-hairline pt-2.5 text-xs text-ink-3">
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
