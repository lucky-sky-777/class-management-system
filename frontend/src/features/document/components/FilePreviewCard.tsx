import React, { useState, useRef, useEffect } from "react";
import { Edit2, Trash2, Heart } from "lucide-react";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";
import { classDocumentsAPI } from "@/features/document/api";
import type { FileItem } from "@/features/document/types";
import { Badge } from "@shared/components/ui/Badge";
import { ConfirmDialog } from "@shared/components/ui/ConfirmDialog";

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

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(fileName);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [localLiked, setLocalLiked] = useState<boolean | null>(null);
  const [isLiking, setIsLiking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const isLiked =
    localLiked !== null
      ? localLiked
      : Boolean(file.isLiked ?? fileFields.is_bookmarked ?? false);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      const dotIndex = editName.lastIndexOf(".");
      if (dotIndex > 0) {
        inputRef.current.setSelectionRange(0, dotIndex);
      } else {
        inputRef.current.select();
      }
    }
  }, [isEditing, editName]);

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
    if (onToggleLike) {
      onToggleLike(file.id);
      return;
    }

    const prevLiked = isLiked;
    setLocalLiked(!prevLiked);
    setIsLiking(true);
    try {
      await classDocumentsAPI.toggleBookmark(file.id);
    } catch {
      setLocalLiked(prevLiked);
    } finally {
      setIsLiking(false);
    }
  };

  const renderActions = () =>
    !isEditing ? (
      <div className="flex items-center gap-0.5 shrink-0">
        {onEdit ? (
          <button
            type="button"
            aria-label="Đổi tên tệp"
            onClick={(e) => {
              e.stopPropagation();
              setEditName(fileName);
              setIsEditing(true);
            }}
            className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity"
          >
            <Edit2 size={14} aria-hidden="true" />
          </button>
        ) : null}

        {onDelete ? (
          <button
            type="button"
            aria-label="Xóa tệp"
            onClick={(e) => {
              e.stopPropagation();
              setIsConfirmDeleteOpen(true);
            }}
            className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity"
          >
            <Trash2 size={14} aria-hidden="true" />
          </button>
        ) : null}

        <button
          type="button"
          disabled={isLiking}
          onClick={handleLikeClick}
          aria-label={isLiked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
          aria-pressed={isLiked}
          className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
            isLiked
              ? "text-[var(--red-text)]"
              : "text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
          }`}
        >
          <Heart
            size={14}
            className={isLiked ? "fill-current" : ""}
            aria-hidden="true"
          />
        </button>
      </div>
    ) : null;

  const deleteModal = (
    <ConfirmDialog
      isOpen={isConfirmDeleteOpen}
      onClose={() => setIsConfirmDeleteOpen(false)}
      onConfirm={() => {
        setIsConfirmDeleteOpen(false);
        onDelete?.(file.id);
      }}
      tone="danger"
      title="Xóa tài liệu?"
      description={
        <>
          Bạn có chắc chắn muốn xóa{" "}
          <strong className="text-[var(--ink-1)] break-all">
            “{fileName}”
          </strong>
          ? Hành động này không thể hoàn tác.
        </>
      }
      confirmLabel="Xóa tệp"
    />
  );

  if (viewMode === "list") {
    return (
      <>
        <div
          className={`group flex items-center justify-between gap-4 px-4 py-3 border-b last:border-b-0 border-[var(--rule)] transition-colors ${
            isEditing
              ? "bg-[var(--primary-fill)]"
              : "bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-2)]/70"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <span className="w-9 h-9 rounded-[10px] bg-[var(--bg-surface-2)] flex items-center justify-center shrink-0">
              <DocumentIcon
                extension={file.fileExtension || fileFields.fileType || ""}
                size={20}
              />
            </span>

            {isEditing ? (
              <input
                ref={inputRef}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleKeyDown}
                aria-label="Tên tài liệu"
                className="w-full max-w-md h-8 px-2.5 text-[14px] font-medium bg-[var(--bg-surface)] text-[var(--ink-1)] border border-[var(--primary-text)] rounded-[8px] outline-none"
              />
            ) : (
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={onClick}
                  title={fileName}
                  className="text-left text-[14px] font-medium text-[var(--ink-1)] hover:text-[var(--primary-text)] truncate transition-colors"
                >
                  {fileName}
                </button>
                {rawExt ? (
                  <Badge tone="neutral" className="hidden md:inline-flex">
                    {rawExt}
                  </Badge>
                ) : null}
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 text-[12px] text-[var(--ink-3)]">
              {uploader ? (
                <span className="truncate max-w-[140px]">{uploader}</span>
              ) : null}
              {uploadDate && uploader ? <span aria-hidden="true">·</span> : null}
              {uploadDate ? <span className="shrink-0">{uploadDate}</span> : null}
            </div>
            {renderActions()}
          </div>
        </div>
        {deleteModal}
      </>
    );
  }

  return (
    <>
      <div
        className={`group bg-[var(--bg-surface)] border rounded-2xl p-4 flex flex-col justify-between gap-4 ui-card-hover ${
          isEditing ? "border-[var(--primary-text)]" : "border-[var(--rule)]"
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => !isEditing && onClick()}
              aria-label={`Mở ${fileName}`}
              className="w-10 h-10 rounded-[12px] bg-[var(--bg-surface-2)] flex items-center justify-center shrink-0"
            >
              <DocumentIcon
                extension={file.fileExtension || fileFields.fileType || ""}
                size={22}
              />
            </button>
            {rawExt ? <Badge tone="neutral">{rawExt}</Badge> : null}
          </div>
          {renderActions()}
        </div>

        <div className="space-y-2 min-w-0">
          {isEditing ? (
            <input
              ref={inputRef}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              aria-label="Tên tài liệu"
              className="w-full h-8 px-2.5 text-[14px] font-medium bg-[var(--bg-surface-2)] text-[var(--ink-1)] border border-[var(--primary-text)] rounded-[8px] outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={onClick}
              title={fileName}
              className="text-left w-full text-[14px] font-semibold text-[var(--ink-1)] hover:text-[var(--primary-text)] line-clamp-2 leading-snug transition-colors"
            >
              {fileName}
            </button>
          )}

          <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[var(--rule)] text-[12px] text-[var(--ink-3)]">
            <span className="truncate min-w-0">{uploader || "Thành viên"}</span>
            {uploadDate ? <span className="shrink-0">{uploadDate}</span> : null}
          </div>
        </div>
      </div>
      {deleteModal}
    </>
  );
};
