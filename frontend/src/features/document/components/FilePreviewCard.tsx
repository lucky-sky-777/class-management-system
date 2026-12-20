import React, { useState, useRef, useEffect } from "react";
import { Edit2, Trash2, Heart } from "lucide-react";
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
    <div className="relative z-10 flex items-center gap-0.5 shrink-0">
      {onEdit && (
        <button
          type="button"
          onClick={handleStartEdit}
          aria-label={`Đổi tên ${fileName}`}
          title="Đổi tên"
          className="p-1.5 rounded-[var(--r-sm)] text-[var(--ink-3)] hover:text-[var(--primary)] hover:bg-[var(--primary-fill)] transition-[background-color,color,opacity,transform] duration-140 active:scale-[0.94] opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
        >
          <Edit2 size={15} aria-hidden="true" />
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
          className="p-1.5 rounded-[var(--r-sm)] text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-[background-color,color,opacity,transform] duration-140 active:scale-[0.94] opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
        >
          <Trash2 size={15} aria-hidden="true" />
        </button>
      )}

      <button
        type="button"
        disabled={isLiking}
        onClick={handleLikeClick}
        aria-pressed={isLiked}
        aria-label={isLiked ? `Bỏ yêu thích ${fileName}` : `Yêu thích ${fileName}`}
        title={isLiked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
        className={[
          "p-1.5 rounded-[var(--r-sm)] transition-[background-color,color,opacity,transform] duration-140 active:scale-[0.94] focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
          isLiked
            ? "text-rose-500 bg-rose-500/15 opacity-100"
            : "text-[var(--ink-3)] hover:text-rose-500 hover:bg-rose-500/15 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100",
        ].join(" ")}
      >
        <Heart size={15} className={isLiked ? "fill-current" : ""} aria-hidden="true" />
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
          <strong className="text-[var(--ink-1)] break-all">“{fileName}”</strong>{" "}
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
          className={[
            "group relative w-full bg-[var(--bg-surface)] border rounded-[var(--r-lg)] px-3.5 py-2.5 flex items-center justify-between gap-3",
            isEditing
              ? "border-[var(--primary)]"
              : "border-[var(--rule)] hover:border-[var(--rule-md)] hover:bg-[var(--bg-surface-2)]/50 transition-[background-color,border-color] duration-140",
          ].join(" ")}
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-[var(--r-md)] bg-[var(--bg-surface-2)] border border-[var(--rule)] flex items-center justify-center shrink-0">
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
                className="relative z-10 w-full max-w-md text-sm font-semibold bg-[var(--bg-surface-2)] text-[var(--ink-1)] border border-[var(--primary)] rounded-[var(--r-sm)] px-2.5 py-1 outline-none focus:ring-2 focus:ring-[var(--primary-soft)]"
              />
            ) : (
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={onClick}
                  title={fileName}
                  className="text-left font-semibold text-sm text-[var(--ink-1)] group-hover:text-[var(--primary)] transition-[color] duration-140 truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-[var(--r-xs)] after:content-[''] after:absolute after:inset-0 after:rounded-[var(--r-lg)]"
                >
                  {fileName}
                </button>
                {rawExt && (
                  <span className="hidden md:inline-flex font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-[var(--r-xs)] bg-[var(--bg-surface-2)] text-[var(--ink-3)] border border-[var(--rule)] shrink-0">
                    {rawExt}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 text-xs text-[var(--ink-3)]">
              {uploader && (
                <span className="font-medium text-[var(--ink-2)] truncate max-w-[140px]">
                  {uploader}
                </span>
              )}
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
        className={[
          "group relative w-full bg-[var(--bg-surface)] border rounded-[var(--r-xl)] p-4 flex flex-col justify-between gap-4",
          isEditing ? "border-[var(--primary)]" : "border-[var(--rule)] hover-lift",
        ].join(" ")}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-[var(--r-md)] bg-[var(--bg-surface-2)] border border-[var(--rule)] flex items-center justify-center shrink-0">
              <DocumentIcon
                extension={file.fileExtension || fileFields.fileType || ""}
                size={22}
              />
            </div>
            {rawExt && (
              <span className="font-mono text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-[var(--r-xs)] bg-[var(--bg-surface-2)] text-[var(--ink-2)] border border-[var(--rule)] shrink-0">
                {rawExt}
              </span>
            )}
          </div>

          {actions}
        </div>

        <div className="space-y-2 min-w-0">
          {isEditing ? (
            <input
              ref={inputRef}
              value={editName}
              aria-label="Tên tệp mới"
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-full text-sm font-semibold bg-[var(--bg-surface-2)] text-[var(--ink-1)] border border-[var(--primary)] rounded-[var(--r-sm)] px-2.5 py-1 outline-none focus:ring-2 focus:ring-[var(--primary-soft)]"
            />
          ) : (
            <h3 className="font-semibold text-sm text-[var(--ink-1)] group-hover:text-[var(--primary)] transition-[color] duration-140 line-clamp-1">
              <button
                type="button"
                onClick={onClick}
                title={fileName}
                className="text-left w-full truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-[var(--r-xs)] after:content-[''] after:absolute after:inset-0 after:rounded-[var(--r-xl)]"
              >
                {fileName}
              </button>
            </h3>
          )}

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--rule)] text-xs text-[var(--ink-3)]">
            <span className="font-medium text-[var(--ink-2)] truncate">
              {uploader || "Thành viên"}
            </span>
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
