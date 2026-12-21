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
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [editName, setEditName] = useState(folder.name);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    if (editName.trim() && editName.trim() !== folder.name) {
      onEdit(folder.id, editName.trim());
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

  const confirmDialog = (
    <ConfirmDialog
      isOpen={isConfirmOpen}
      title="Xóa thư mục này?"
      description={`Toàn bộ tài liệu bên trong “${folder.name}” sẽ bị xóa vĩnh viễn.`}
      confirmLabel="Xóa thư mục"
      tone="danger"
      onConfirm={() => {
        setIsConfirmOpen(false);
        onDelete(folder.id);
      }}
      onClose={() => setIsConfirmOpen(false)}
    />
  );

  if (viewMode === "grid") {
    return (
      <>
        <div
          className={`group surface-card p-4 flex flex-col gap-3 transition-[border-color,box-shadow] duration-150 ${
            isEditing
              ? "border-[var(--accent)]"
              : "hover:border-[var(--rule-lg)] hover:shadow-[var(--shadow-xs)]"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => !isEditing && onClick(folder)}
              aria-label={`Mở thư mục ${folder.name}`}
              className="w-10 h-10 rounded-[10px] bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center shrink-0"
            >
              <Folder size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>

            {!isEditing ? (
              <div className="flex items-center gap-0.5 sm:opacity-60 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditName(folder.name);
                    setIsEditing(true);
                  }}
                  aria-label={`Đổi tên thư mục ${folder.name}`}
                  className="w-7 h-7 rounded-[7px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
                >
                  <Edit2 size={14} strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsConfirmOpen(true);
                  }}
                  aria-label={`Xóa thư mục ${folder.name}`}
                  className="w-7 h-7 rounded-[7px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-colors"
                >
                  <Trash2 size={14} strokeWidth={1.75} />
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
                onClick={(e) => e.stopPropagation()}
                aria-label="Tên thư mục mới"
                className="input-ui h-8 text-[13.5px] font-medium"
              />
            ) : (
              <button
                type="button"
                onClick={() => onClick(folder)}
                className="text-left w-full"
              >
                <h3
                  className="text-[14.5px] font-semibold text-[var(--ink-1)] group-hover:text-[var(--accent-text)] truncate transition-colors"
                  title={folder.name}
                >
                  {folder.name}
                </h3>
                <p className="text-[12px] text-[var(--ink-3)] mt-0.5 tabular-nums">
                  {folder.itemCount ?? 0} mục
                </p>
              </button>
            )}
          </div>
        </div>
        {confirmDialog}
      </>
    );
  }

  return (
    <>
      <div className="group px-4 py-3 flex items-center gap-3.5 hover:bg-[var(--bg-surface-2)]/70 transition-colors">
        <button
          type="button"
          onClick={() => !isEditing && onClick(folder)}
          aria-label={`Mở thư mục ${folder.name}`}
          className="w-9 h-9 rounded-[9px] bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center shrink-0"
        >
          <Folder size={17} strokeWidth={1.75} aria-hidden="true" />
        </button>

        <div className="flex-1 min-w-0">
          {isEditing ? (
            <input
              ref={inputRef}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              onClick={(e) => e.stopPropagation()}
              aria-label="Tên thư mục mới"
              className="input-ui h-8 max-w-sm text-[13.5px] font-medium"
            />
          ) : (
            <button
              type="button"
              onClick={() => onClick(folder)}
              className="text-left w-full min-w-0"
            >
              <h3
                className="text-[14px] font-medium text-[var(--ink-1)] group-hover:text-[var(--accent-text)] truncate transition-colors"
                title={folder.name}
              >
                {folder.name}
              </h3>
            </button>
          )}
        </div>

        <span className="hidden sm:inline text-[12.5px] text-[var(--ink-3)] tabular-nums shrink-0 w-20 text-right">
          {folder.itemCount ?? 0} mục
        </span>

        <div className="flex items-center gap-0.5 shrink-0 sm:opacity-60 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
          {!isEditing ? (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setEditName(folder.name);
                  setIsEditing(true);
                }}
                aria-label={`Đổi tên thư mục ${folder.name}`}
                className="w-7 h-7 rounded-[7px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]"
              >
                <Edit2 size={14} strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsConfirmOpen(true);
                }}
                aria-label={`Xóa thư mục ${folder.name}`}
                className="w-7 h-7 rounded-[7px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)]"
              >
                <Trash2 size={14} strokeWidth={1.75} />
              </button>
            </>
          ) : null}
        </div>
      </div>
      {confirmDialog}
    </>
  );
};
