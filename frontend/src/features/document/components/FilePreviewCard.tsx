import React, { useState, useRef, useEffect } from "react";
import { Edit2, Trash2, Heart, FileText } from "lucide-react";
import { classDocumentsAPI } from "@/features/document/api";
import type { FileItem } from "@/features/document/types";
import { ConfirmDialog } from "@shared/components/ui/ConfirmDialog";
import { formatDate, getExtLabel } from "@shared/utils/format";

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
  const rawExt =
    file.fileExtension ||
    fileFields.fileType ||
    (fileName.includes(".") ? fileName.split(".").pop() : "") ||
    "";
  const extLabel = getExtLabel(rawExt);

  const isList = viewMode === "list";

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(fileName);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const [isLiked, setIsLiked] = useState<boolean>(
    Boolean(file.isLiked ?? fileFields.is_bookmarked ?? false),
  );
  const [isLiking, setIsLiking] = useState(false);

  const [prevLikedProp, setPrevLikedProp] = useState(
    Boolean(file.isLiked ?? fileFields.is_bookmarked ?? false),
  );
  const nextLikedProp = Boolean(
    file.isLiked ?? fileFields.is_bookmarked ?? false,
  );
  if (nextLikedProp !== prevLikedProp) {
    setPrevLikedProp(nextLikedProp);
    setIsLiked(nextLikedProp);
  }

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      const dotIndex = inputRef.current.value.lastIndexOf(".");
      if (dotIndex > 0) inputRef.current.setSelectionRange(0, dotIndex);
      else inputRef.current.select();
    }
  }, [isEditing]);

  const handleStartEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditName(fileName);
    setIsEditing(true);
  };

  const handleSave = () => {
    const trimmed = editName.trim();
    if (trimmed && trimmed !== fileName) onEdit?.(file.id, trimmed);
    else setEditName(fileName);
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
      setIsLiked((prev) => !prev);
      onToggleLike(file.id);
      return;
    }

    const prevLiked = isLiked;
    setIsLiked(!prevLiked);
    setIsLiking(true);
    try {
      await classDocumentsAPI.toggleBookmark(file.id);
    } catch {
      setIsLiked(prevLiked);
    } finally {
      setIsLiking(false);
    }
  };

  const actions = !isEditing ? (
    <div className="flex items-center gap-0.5 shrink-0">
      {onEdit ? (
        <button
          type="button"
          onClick={handleStartEdit}
          aria-label={`Đổi tên ${fileName}`}
          className="w-7 h-7 rounded-[7px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] sm:opacity-60 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-colors"
        >
          <Edit2 size={14} strokeWidth={1.75} />
        </button>
      ) : null}

      {onDelete ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsConfirmDeleteOpen(true);
          }}
          aria-label={`Xóa ${fileName}`}
          className="w-7 h-7 rounded-[7px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] sm:opacity-60 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-colors"
        >
          <Trash2 size={14} strokeWidth={1.75} />
        </button>
      ) : null}

      <button
        type="button"
        disabled={isLiking}
        onClick={handleLikeClick}
        aria-label={isLiked ? `Bỏ lưu ${fileName}` : `Lưu ${fileName}`}
        className={`w-7 h-7 rounded-[7px] flex items-center justify-center transition-colors ${
          isLiked
            ? "text-[var(--red-text)]"
            : "text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] sm:opacity-60 sm:group-hover:opacity-100 focus-visible:opacity-100"
        }`}
      >
        <Heart size={14} strokeWidth={1.75} className={isLiked ? "fill-current" : ""} />
      </button>
    </div>
  ) : null;

  const confirmModal = (
    <ConfirmDialog
      isOpen={isConfirmDeleteOpen}
      title="Xóa tài liệu này?"
      description={`Bạn có chắc muốn xóa “${fileName}”? Hành động này không thể hoàn tác.`}
      confirmLabel="Xóa tài liệu"
      tone="danger"
      onConfirm={() => {
        setIsConfirmDeleteOpen(false);
        onDelete?.(file.id);
      }}
      onClose={() => setIsConfirmDeleteOpen(false)}
    />
  );

  if (isList) {
    return (
      <>
        <div
          className={`group w-full px-4 py-3 flex items-center justify-between gap-4 hover:bg-[var(--bg-surface-2)]/70 transition-colors ${
            isEditing ? "bg-[var(--accent-subtle)]/40" : ""
          }`}
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <span
              aria-hidden="true"
              className="w-9 h-9 rounded-[9px] bg-[var(--bg-surface-2)] border border-[var(--rule)] text-[var(--ink-2)] flex items-center justify-center shrink-0"
            >
              <FileText size={16} strokeWidth={1.7} />
            </span>

            {isEditing ? (
              <input
                ref={inputRef}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleKeyDown}
                onClick={(e) => e.stopPropagation()}
                aria-label="Tên tài liệu mới"
                className="input-ui h-8 max-w-md text-[13.5px] font-medium"
              />
            ) : (
              <button
                type="button"
                onClick={onClick}
                className="min-w-0 flex-1 text-left"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="text-[14px] font-medium text-[var(--ink-1)] group-hover:text-[var(--accent-text)] truncate transition-colors"
                    title={fileName}
                  >
                    {fileName}
                  </span>
                  <span className="hidden md:inline-flex items-center h-5 px-1.5 rounded-[5px] bg-[var(--bg-surface-2)] border border-[var(--rule)] font-mono text-[10.5px] text-[var(--ink-2)] shrink-0">
                    {extLabel}
                  </span>
                </div>
                <p className="text-[12px] text-[var(--ink-3)] truncate sm:hidden mt-0.5">
                  {uploader || "Thành viên"}
                  {uploadDate ? ` · ${formatDate(uploadDate)}` : ""}
                </p>
              </button>
            )}
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden sm:inline text-[12.5px] text-[var(--ink-2)] truncate max-w-[140px]">
              {uploader || "Thành viên"}
            </span>
            {uploadDate ? (
              <span className="hidden md:inline text-[12px] text-[var(--ink-3)] tabular-nums shrink-0 w-24 text-right">
                {formatDate(uploadDate)}
              </span>
            ) : null}
            {actions}
          </div>
        </div>
        {confirmModal}
      </>
    );
  }

  return (
    <>
      <article
        className={`group surface-card p-4 flex flex-col justify-between gap-4 transition-[border-color,box-shadow] duration-150 ${
          isEditing
            ? "border-[var(--accent)]"
            : "hover:border-[var(--rule-lg)] hover:shadow-[var(--shadow-xs)]"
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center h-5 px-2 rounded-[6px] bg-[var(--bg-surface-2)] border border-[var(--rule)] font-mono text-[11px] font-medium text-[var(--ink-2)]">
              {extLabel}
            </span>
          </div>
          {actions}
        </div>

        <div className="min-w-0">
          {isEditing ? (
            <input
              ref={inputRef}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              onClick={(e) => e.stopPropagation()}
              aria-label="Tên tài liệu mới"
              className="input-ui h-8 text-[13.5px] font-medium"
            />
          ) : (
            <button
              type="button"
              onClick={onClick}
              className="text-left w-full space-y-3"
            >
              <h3
                className="text-[14.5px] font-semibold text-[var(--ink-1)] group-hover:text-[var(--accent-text)] line-clamp-2 leading-snug min-h-[2.7em] transition-colors"
                title={fileName}
              >
                {fileName}
              </h3>

              <div className="pt-3 border-t border-[var(--rule)] flex items-center justify-between gap-2 text-[12px] text-[var(--ink-3)]">
                <span className="truncate text-[var(--ink-2)]">
                  {uploader || "Thành viên"}
                </span>
                {uploadDate ? (
                  <span className="shrink-0 tabular-nums">
                    {formatDate(uploadDate)}
                  </span>
                ) : null}
              </div>
            </button>
          )}
        </div>
      </article>
      {confirmModal}
    </>
  );
};
