import React, { useState, useRef, useEffect } from "react";
import { Edit2, Trash2, Heart } from "lucide-react";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";
import { classDocumentsAPI } from "@/features/document/api";
import type { FileItem } from "@/features/document/types";
import { ConfirmModal } from "@shared/components/ui/ConfirmModal";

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
  const fileName = file.name || (file as any).fileName || "Tài liệu không tên";
  const uploadDate = file.uploadDate || (file as any).created_at || "";
  const uploader = file.uploader || (file as any).creator_display_name || "";
  const isList = viewMode === "list";

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(fileName);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const initialLiked = Boolean(
    file.isLiked ?? (file as any).is_bookmarked ?? false,
  );
  const [isLiked, setIsLiked] = useState<boolean>(initialLiked);
  const [isLiking, setIsLiking] = useState(false);

  useEffect(() => {
    setIsLiked(Boolean(file.isLiked ?? (file as any).is_bookmarked ?? false));
  }, [file.isLiked, (file as any).is_bookmarked]);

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
    } catch (error) {
      setIsLiked(prevLiked);
      console.error("Lỗi yêu thích tài liệu:", error);
    } finally {
      setIsLiking(false);
    }
  };

  const renderActions = () =>
    !isEditing && (
      <div className="flex items-center gap-1 shrink-0">
        {onEdit && (
          <button
            type="button"
            onClick={handleStartEdit}
            aria-label={`Đổi tên ${fileName}`}
            className="p-1.5 text-[var(--ink-3)] hover:text-[var(--primary-text)] hover:bg-[var(--primary-fill)] rounded-[var(--r-sm)] transition-colors active:scale-95 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100"
            title="Đổi tên"
          >
            <Edit2 size={15} />
          </button>
        )}

        {onDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowDeleteConfirm(true);
            }}
            aria-label={`Xóa ${fileName}`}
            className="p-1.5 text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] rounded-[var(--r-sm)] transition-colors active:scale-95 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100"
            title="Xóa tệp"
          >
            <Trash2 size={15} />
          </button>
        )}

        <button
          type="button"
          disabled={isLiking}
          onClick={handleLikeClick}
          aria-label={isLiked ? `Bỏ yêu thích ${fileName}` : `Yêu thích ${fileName}`}
          aria-pressed={isLiked}
          className={`p-1.5 rounded-[var(--r-sm)] transition-[color,background-color,opacity,transform] duration-150 active:scale-95 ${
            isLiked
              ? "text-[var(--red)] bg-[var(--red-fill)] opacity-100"
              : "text-[var(--ink-3)] hover:text-[var(--red)] hover:bg-[var(--red-fill)] opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100"
          }`}
          title={isLiked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
        >
          <Heart size={15} className={isLiked ? "fill-current" : ""} />
        </button>
      </div>
    );

  const confirmModal = onDelete ? (
    <ConfirmModal
      isOpen={showDeleteConfirm}
      onClose={() => setShowDeleteConfirm(false)}
      onConfirm={() => {
        onDelete(file.id);
        setShowDeleteConfirm(false);
      }}
      title="Xóa tài liệu"
      description={`Bạn có chắc chắn muốn xóa tệp “${fileName}” không?`}
      confirmText="Xóa tệp"
      variant="danger"
    />
  ) : null;

  if (isList) {
    return (
      <>
        <div
          onClick={() => !isEditing && onClick()}
          onKeyDown={(e) => {
            if (!isEditing && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              onClick();
            }
          }}
          role="button"
          tabIndex={0}
          className={`bg-[var(--bg-surface)] border ${
            isEditing
              ? "border-[var(--primary)] shadow-[var(--shadow-md)]"
              : "border-[var(--rule)] shadow-[var(--shadow-xs)]"
          } rounded-[var(--r-lg)] px-4 py-2.5 flex items-center justify-between gap-4 hover:shadow-[var(--shadow-sm)] hover:border-[var(--rule-md)] cursor-pointer transition-[border-color,box-shadow] duration-150 w-full group`}
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="shrink-0">
              <DocumentIcon
                extension={file.fileExtension || (file as any).fileType || ""}
                size={22}
              />
            </div>

            {isEditing ? (
              <input
                ref={inputRef}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleKeyDown}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md text-sm font-semibold text-[var(--ink-1)] border border-[var(--primary)] rounded-[var(--r-sm)] px-2 py-0.5 outline-none bg-[var(--bg-surface-2)]"
              />
            ) : (
              <h3
                className="font-sans font-semibold text-sm text-[var(--ink-1)] truncate"
                title={fileName}
              >
                {fileName}
              </h3>
            )}
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden sm:flex items-center gap-2 text-xs text-[var(--ink-3)] tabular-nums">
              {uploadDate && <span className="shrink-0">{uploadDate}</span>}
              {uploadDate && uploader && <span aria-hidden="true">·</span>}
              {uploader && (
                <span className="truncate max-w-[140px]">{uploader}</span>
              )}
            </div>

            {renderActions()}
          </div>
        </div>
        {confirmModal}
      </>
    );
  }

  return (
    <>
      <div
        onClick={() => !isEditing && onClick()}
        onKeyDown={(e) => {
          if (!isEditing && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onClick();
          }
        }}
        role="button"
        tabIndex={0}
        className={`bg-[var(--bg-surface)] border ${
          isEditing
            ? "border-[var(--primary)] shadow-[var(--shadow-md)]"
            : "border-[var(--rule)] shadow-[var(--shadow-xs)]"
        } rounded-[var(--r-xl)] p-4 flex flex-col gap-3 hover:shadow-[var(--shadow-md)] hover:border-[var(--rule-md)] hover-lift cursor-pointer transition-[border-color,box-shadow,transform] duration-150 w-full group relative`}
      >
        <div className="flex justify-between items-start gap-2">
          <DocumentIcon
            extension={file.fileExtension || (file as any).fileType || ""}
            size={28}
          />
          {renderActions()}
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
              className="w-full text-sm font-semibold text-[var(--ink-1)] border border-[var(--primary)] rounded-[var(--r-sm)] px-2 py-0.5 outline-none bg-[var(--bg-surface-2)]"
            />
          ) : (
            <h3
              className="font-sans font-semibold text-sm text-[var(--ink-1)] truncate"
              title={fileName}
            >
              {fileName}
            </h3>
          )}

          <div className="flex items-center gap-1.5 mt-1 text-xs text-[var(--ink-3)] tabular-nums">
            {uploadDate && <span className="shrink-0">{uploadDate}</span>}
            {uploadDate && uploader && <span aria-hidden="true">·</span>}
            {uploader && <span className="truncate">{uploader}</span>}
          </div>
        </div>
      </div>
      {confirmModal}
    </>
  );
};
