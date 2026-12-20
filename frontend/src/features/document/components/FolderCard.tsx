import React, { useState, useRef, useEffect } from "react";
import { Folder, Edit2, Trash2 } from "lucide-react";
import { ConfirmModal } from "@shared/components/ui";
import type { FolderItem } from "@features/document/types";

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
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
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
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      setEditName(folder.name);
      setIsEditing(false);
    }
  };

  const confirmModal = (
    <ConfirmModal
      isOpen={isConfirmOpen}
      onClose={() => setIsConfirmOpen(false)}
      onConfirm={() => {
        setIsConfirmOpen(false);
        onDelete(folder.id);
      }}
      variant="danger"
      title="Xóa thư mục?"
      description={
        <>
          Bạn có chắc chắn muốn xóa thư mục{" "}
          <strong className="text-[var(--ink-1)] break-words">
            “{folder.name}”
          </strong>{" "}
          và toàn bộ tài liệu bên trong không?
        </>
      }
      confirmText="Xóa thư mục"
    />
  );

  // Actions stay accessible on touchscreens & keyboard focus-within
  const actionButtons = !isEditing && (
    <div className="relative z-10 flex items-center gap-1 shrink-0 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 transition-opacity duration-150">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setEditName(folder.name);
          setIsEditing(true);
        }}
        aria-label={`Đổi tên thư mục ${folder.name}`}
        title="Đổi tên"
        className="p-1.5 text-[var(--ink-3)] hover:text-[var(--primary)] hover:bg-[var(--primary-fill)] rounded-[var(--r-sm)] transition-[background-color,color,transform] duration-140 active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
      >
        <Edit2 size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsConfirmOpen(true);
        }}
        aria-label={`Xóa thư mục ${folder.name}`}
        title="Xóa thư mục"
        className="p-1.5 text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] rounded-[var(--r-sm)] transition-[background-color,color,transform] duration-140 active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
      >
        <Trash2 size={15} aria-hidden="true" />
      </button>
    </div>
  );

  if (viewMode === "grid") {
    return (
      <>
        <article
          className={[
            "group relative rounded-[var(--r-xl)] border bg-[var(--bg-surface)] p-4 flex flex-col gap-3",
            isEditing ? "border-[var(--primary)] shadow-[var(--shadow-sm)]" : "border-[var(--rule)] hover-lift",
          ].join(" ")}
        >
          <div className="flex justify-between items-start gap-2">
            <Folder
              className="text-[var(--sky)] shrink-0"
              fill="currentColor"
              size={34}
              aria-hidden="true"
            />
            {actionButtons}
          </div>

          <div className="min-w-0">
            {isEditing ? (
              <input
                ref={inputRef}
                value={editName}
                aria-label="Tên thư mục mới"
                onChange={(e) => setEditName(e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleKeyDown}
                onClick={(e) => e.stopPropagation()}
                className="relative z-10 w-full text-sm font-semibold text-[var(--ink-1)] border border-[var(--primary)] rounded-[var(--r-sm)] px-2 py-1 outline-none bg-[var(--bg-surface-2)] focus:ring-2 focus:ring-[var(--primary)]/20"
              />
            ) : (
              <h3 className="font-semibold text-[15px] text-[var(--ink-1)] truncate">
                <button
                  type="button"
                  onClick={() => onClick(folder)}
                  title={folder.name}
                  className="text-left w-full truncate hover:text-[var(--primary)] transition-[color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-[var(--r-xs)] after:content-[''] after:absolute after:inset-0 after:rounded-[var(--r-xl)]"
                >
                  {folder.name}
                </button>
              </h3>
            )}
            <p className="text-xs text-[var(--ink-3)] mt-1 tabular-nums">
              {folder.itemCount ?? 0} mục
            </p>
          </div>
        </article>
        {confirmModal}
      </>
    );
  }

  return (
    <>
      <article
        className={[
          "group relative rounded-[var(--r-lg)] border bg-[var(--bg-surface)] px-3.5 py-2.5 flex items-center gap-3",
          isEditing
            ? "border-[var(--primary)]"
            : "border-[var(--rule)] hover:border-[var(--rule-md)] hover:bg-[var(--bg-surface-2)]/50 transition-[background-color,border-color] duration-140",
        ].join(" ")}
      >
        <Folder
          className="text-[var(--sky)] shrink-0"
          fill="currentColor"
          size={22}
          aria-hidden="true"
        />

        <div className="flex-1 min-w-0">
          {isEditing ? (
            <input
              ref={inputRef}
              value={editName}
              aria-label="Tên thư mục mới"
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-full max-w-xs text-sm font-semibold text-[var(--ink-1)] border border-[var(--primary)] rounded-[var(--r-sm)] px-2 py-1 outline-none focus:ring-2 focus:ring-[var(--primary-soft)] bg-[var(--bg-surface-2)]"
            />
          ) : (
            <button
              type="button"
              onClick={() => onClick(folder)}
              title={folder.name}
              className="text-left font-semibold text-sm text-[var(--ink-1)] hover:text-[var(--primary)] truncate block max-w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-[var(--r-xs)] after:content-[''] after:absolute after:inset-0 after:rounded-[var(--r-lg)]"
            >
              {folder.name}
            </button>
          )}
        </div>

        <span className="hidden sm:inline text-xs text-[var(--ink-3)] tabular-nums shrink-0 pr-2">
          {folder.itemCount ?? 0} mục
        </span>

        {actionButtons}
      </article>
      {confirmModal}
    </>
  );
};
