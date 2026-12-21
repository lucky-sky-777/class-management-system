import React, { useState, useRef, useEffect } from "react";
import { Folder, Edit2, Trash2 } from "lucide-react";
import type { FolderItem } from "@features/document/types";
import { ConfirmDialog } from "@shared/components/ui/ConfirmDialog";

interface FolderCardProps {
  folder: FolderItem;
  onClick: (folder: FolderItem) => void;
  onEdit: (id: string | number, newName: string) => void;
  onDelete: (id: string | number) => void;
  viewMode?: "grid" | "list";
}

export const FolderCard: React.FC<FolderCardProps> = ({
  folder,
  onClick,
  onEdit,
  onDelete,
  viewMode = "grid",
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(folder.name);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    const trimmed = editName.trim();
    if (trimmed && trimmed !== folder.name) {
      onEdit(folder.id, trimmed);
    } else {
      setEditName(folder.name);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSave();
    else if (e.key === "Escape") {
      setEditName(folder.name);
      setIsEditing(false);
    }
  };

  const deleteDialog = (
    <ConfirmDialog
      isOpen={confirmDeleteOpen}
      onClose={() => setConfirmDeleteOpen(false)}
      onConfirm={() => {
        setConfirmDeleteOpen(false);
        onDelete(folder.id);
      }}
      tone="danger"
      title="Xóa thư mục?"
      description={
        <>
          Bạn có chắc muốn xóa thư mục{" "}
          <strong className="text-[var(--ink-1)] break-words">
            “{folder.name}”
          </strong>{" "}
          và toàn bộ tài liệu bên trong? Hành động này không thể hoàn tác.
        </>
      }
      confirmLabel="Xóa thư mục"
    />
  );

  if (viewMode === "list") {
    return (
      <>
        <div
          className={`group flex items-center gap-3.5 px-4 py-3 border-b last:border-b-0 border-[var(--rule)] transition-colors ${
            isEditing
              ? "bg-[var(--primary-fill)]"
              : "bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-2)]/70"
          }`}
        >
          <Folder
            size={18}
            strokeWidth={1.75}
            className="text-[var(--primary-text)] shrink-0"
            aria-hidden="true"
          />

          <div className="flex-1 min-w-0">
            {isEditing ? (
              <input
                ref={inputRef}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleKeyDown}
                aria-label="Tên thư mục"
                className="w-full max-w-sm h-8 px-2.5 text-[14px] font-medium bg-[var(--bg-surface)] text-[var(--ink-1)] border border-[var(--primary-text)] rounded-[8px] outline-none"
              />
            ) : (
              <button
                type="button"
                onClick={() => onClick(folder)}
                title={folder.name}
                className="text-left w-full text-[14px] font-medium text-[var(--ink-1)] hover:text-[var(--primary-text)] truncate transition-colors"
              >
                {folder.name}
              </button>
            )}
          </div>

          <span className="hidden sm:inline text-[12px] text-[var(--ink-3)] tabular-nums shrink-0">
            {folder.itemCount} mục
          </span>

          {!isEditing ? (
            <div className="flex items-center gap-1 shrink-0 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
              <button
                type="button"
                aria-label="Đổi tên thư mục"
                onClick={() => {
                  setEditName(folder.name);
                  setIsEditing(true);
                }}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-3)] transition-colors"
              >
                <Edit2 size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Xóa thư mục"
                onClick={() => setConfirmDeleteOpen(true)}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-colors"
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>
        {deleteDialog}
      </>
    );
  }

  return (
    <>
      <div
        className={`group bg-[var(--bg-surface)] border rounded-2xl p-4 flex flex-col gap-3 ui-card-hover ${
          isEditing ? "border-[var(--primary-text)]" : "border-[var(--rule)]"
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => !isEditing && onClick(folder)}
            aria-label={`Mở thư mục ${folder.name}`}
            className="w-10 h-10 rounded-[12px] bg-[var(--bg-surface-2)] text-[var(--primary-text)] flex items-center justify-center shrink-0"
          >
            <Folder size={20} strokeWidth={1.65} aria-hidden="true" />
          </button>

          {!isEditing ? (
            <div className="flex items-center gap-0.5 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
              <button
                type="button"
                aria-label="Đổi tên thư mục"
                onClick={() => {
                  setEditName(folder.name);
                  setIsEditing(true);
                }}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
              >
                <Edit2 size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Xóa thư mục"
                onClick={() => setConfirmDeleteOpen(true)}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-colors"
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>

        <div className="min-w-0">
          {isEditing ? (
            <input
              ref={inputRef}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              aria-label="Tên thư mục"
              className="w-full h-8 px-2.5 text-[14px] font-medium text-[var(--ink-1)] bg-[var(--bg-surface-2)] border border-[var(--primary-text)] rounded-[8px] outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => onClick(folder)}
              title={folder.name}
              className="text-left w-full text-[14px] font-semibold text-[var(--ink-1)] hover:text-[var(--primary-text)] truncate transition-colors"
            >
              {folder.name}
            </button>
          )}
          <p className="text-[12px] text-[var(--ink-3)] mt-0.5 tabular-nums">
            {folder.itemCount} mục
          </p>
        </div>
      </div>
      {deleteDialog}
    </>
  );
};
