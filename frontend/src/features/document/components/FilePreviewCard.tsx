// src/features/classDocuments/components/FilePreviewCard.tsx
import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Edit2, Trash2, Heart, AlertTriangle } from "lucide-react";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";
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

  const initialLiked = Boolean(
    file.isLiked ?? fileFields.is_bookmarked ?? false,
  );
  const [isLiked, setIsLiked] = useState<boolean>(initialLiked);
  const [isLiking, setIsLiking] = useState(false);

  useEffect(() => {
    setIsLiked(Boolean(file.isLiked ?? fileFields.is_bookmarked ?? false));
  }, [file.isLiked, fileFields.is_bookmarked]);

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

  // Cụm nút thao tác: Đổi tên -> Xóa -> Yêu thích
  const renderActions = () =>
    !isEditing && (
      <div className="flex items-center gap-1 shrink-0">
        {onEdit && (
          <button
            type="button"
            onClick={handleStartEdit}
            className="p-1.5 rounded-lg text-[var(--ink-3)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-all active:scale-95 opacity-80 sm:opacity-0 sm:group-hover:opacity-100"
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
              setIsConfirmDeleteOpen(true);
            }}
            className="p-1.5 rounded-lg text-[var(--ink-3)] hover:text-rose-500 hover:bg-rose-500/15 transition-all active:scale-95 opacity-80 sm:opacity-0 sm:group-hover:opacity-100"
            title="Xóa tệp"
          >
            <Trash2 size={15} />
          </button>
        )}

        <button
          type="button"
          disabled={isLiking}
          onClick={handleLikeClick}
          className={`p-1.5 rounded-lg transition-all active:scale-95 ${
            isLiked
              ? "text-rose-500 bg-rose-500/15 opacity-100"
              : "text-[var(--ink-3)] hover:text-rose-500 hover:bg-rose-500/15 opacity-80 sm:opacity-0 sm:group-hover:opacity-100"
          }`}
          title={isLiked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
        >
          <Heart size={15} className={isLiked ? "fill-current" : ""} />
        </button>
      </div>
    );

  // Modal xác nhận xóa đồng bộ giao diện
  const renderDeleteModal = () =>
    isConfirmDeleteOpen &&
    createPortal(
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={() => setIsConfirmDeleteOpen(false)}
      >
        <div
          className="bg-[var(--bg-surface)] w-full max-w-sm rounded-3xl border border-[var(--ink-1)]/20 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.35)] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6 pb-5 bg-gradient-to-b from-[var(--red)]/12 via-[var(--red)]/4 to-transparent">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 text-rose-500 border border-[var(--ink-1)]/15 flex items-center justify-center mb-4">
              <AlertTriangle size={22} />
            </div>
            <h3 className="text-lg font-extrabold text-[var(--ink-1)] tracking-tight mb-1.5">
              Xóa tài liệu?
            </h3>
            <p className="text-xs text-[var(--ink-2)] leading-relaxed">
              Bạn có chắc chắn muốn xóa{" "}
              <strong className="text-[var(--ink-1)] break-all">
                "{fileName}"
              </strong>{" "}
              không? Hành động này không thể hoàn tác.
            </p>
          </div>
          <div className="px-6 pb-6 pt-2 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsConfirmDeleteOpen(false)}
              className="w-full py-2.5 text-xs font-bold text-[var(--ink-1)] bg-[var(--bg-surface-2)] hover:opacity-80 border border-[var(--ink-1)]/15 rounded-xl transition-all"
            >
              Hủy bỏ
            </button>
            <button
              type="button"
              onClick={() => {
                setIsConfirmDeleteOpen(false);
                onDelete?.(file.id);
              }}
              className="w-full py-2.5 text-xs font-bold text-white bg-[var(--red)] hover:bg-[var(--red-text)] border border-[var(--ink-1)]/20 rounded-xl transition-all active:scale-95"
            >
              Xóa tệp
            </button>
          </div>
        </div>
      </div>,
      document.body,
    );

  // ==========================================
  // CHẾ ĐỘ LIST (HÀNG NGANG)
  // ==========================================
  if (isList) {
    return (
      <>
        <div
          onClick={() => !isEditing && onClick()}
          className={`group w-full bg-[var(--bg-surface)] border ${
            isEditing
              ? "border-[var(--primary)]"
              : "border-[var(--ink-1)]/15 hover:border-[var(--primary)]/60"
          } rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-4 cursor-pointer transition-all duration-150`}
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--ink-1)]/10 flex items-center justify-center shrink-0 dark:brightness-[0.9]">
              <DocumentIcon
                extension={file.fileExtension || fileFields.fileType || ""}
                size={20}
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
                className="w-full max-w-md text-sm font-bold !bg-[var(--bg-surface-2)] !text-[var(--ink-1)] border border-[var(--primary)] rounded-lg px-2.5 py-1 outline-none [color-scheme:light_dark]"
              />
            ) : (
              <div className="flex items-center gap-2 min-w-0">
                <h4
                  className="font-bold text-sm text-[var(--ink-1)] group-hover:text-[var(--primary)] transition-colors truncate"
                  title={fileName}
                >
                  {fileName}
                </h4>
                {rawExt && (
                  <span className="hidden md:inline-block font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[var(--bg-surface-2)] text-[var(--ink-3)] border border-[var(--ink-1)]/10 shrink-0">
                    {rawExt}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden sm:flex items-center gap-2 text-xs text-[var(--ink-3)]">
              {uploader && (
                <span className="font-medium text-[var(--ink-2)] truncate max-w-[140px]">
                  {uploader}
                </span>
              )}
              {uploadDate && uploader && <span>•</span>}
              {uploadDate && <span className="shrink-0">{uploadDate}</span>}
            </div>

            {renderActions()}
          </div>
        </div>
        {renderDeleteModal()}
      </>
    );
  }

  // ==========================================
  // CHẾ ĐỘ GRID (THẺ VUÔNG VỨC)
  // ==========================================
  return (
    <>
      <div
        onClick={() => !isEditing && onClick()}
        className={`group relative w-full bg-[var(--bg-surface)] border ${
          isEditing
            ? "border-[var(--primary)]"
            : "border-[var(--ink-1)]/15 hover:border-[var(--primary)]/60"
        } rounded-2xl p-4 flex flex-col justify-between gap-4 cursor-pointer transition-all duration-200 hover:-translate-y-0.5`}
      >
        {/* Hàng trên: Khung Icon + Badge đuôi file + Nút thao tác */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-11 h-11 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--ink-1)]/10 flex items-center justify-center shrink-0 dark:brightness-[0.9]">
              <DocumentIcon
                extension={file.fileExtension || fileFields.fileType || ""}
                size={24}
              />
            </div>
            {rawExt && (
              <span className="font-mono text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md bg-[var(--bg-surface-2)] text-[var(--ink-2)] border border-[var(--ink-1)]/10">
                {rawExt}
              </span>
            )}
          </div>

          {renderActions()}
        </div>

        {/* Hàng dưới: Tên tệp & Thông tin người đăng */}
        <div className="space-y-1.5">
          {isEditing ? (
            <input
              ref={inputRef}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              onClick={(e) => e.stopPropagation()}
              className="w-full text-sm font-bold !bg-[var(--bg-surface-2)] !text-[var(--ink-1)] border border-[var(--primary)] rounded-lg px-2.5 py-1 outline-none [color-scheme:light_dark]"
            />
          ) : (
            <h4
              className="font-extrabold text-sm text-[var(--ink-1)] group-hover:text-[var(--primary)] transition-colors line-clamp-1"
              title={fileName}
            >
              {fileName}
            </h4>
          )}

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--ink-1)]/10 text-[11px] text-[var(--ink-3)]">
            <span className="font-semibold text-[var(--ink-2)] truncate">
              {uploader || "Thành viên"}
            </span>
            {uploadDate && <span className="shrink-0">{uploadDate}</span>}
          </div>
        </div>
      </div>
      {renderDeleteModal()}
    </>
  );
};
