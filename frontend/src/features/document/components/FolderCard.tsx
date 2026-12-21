import React, { useState, useRef, useEffect } from "react";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";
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
          <strong className="break-words font-semibold text-ink">
            “{folder.name}”
          </strong>{" "}
          và toàn bộ tài liệu bên trong không?
        </>
      }
      confirmText="Xóa thư mục"
    />
  );

  const actionButtons = !isEditing && (
    <div className="relative z-raised flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity duration-fast lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setEditName(folder.name);
          setIsEditing(true);
        }}
        aria-label={`Đổi tên thư mục ${folder.name}`}
        title="Đổi tên"
        className="cm-hit grid size-7 cursor-pointer place-items-center rounded-md text-ink-3 hover:bg-surface-2 hover:text-ink"
      >
        <Icons.Edit size={15} />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsConfirmOpen(true);
        }}
        aria-label={`Xóa thư mục ${folder.name}`}
        title="Xóa thư mục"
        className="cm-hit grid size-7 cursor-pointer place-items-center rounded-md text-ink-3 hover:bg-danger/10 hover:text-danger-text"
      >
        <Icons.Trash size={15} />
      </button>
    </div>
  );

  if (viewMode === "grid") {
    return (
      <>
        <article
          className={cn(
            "group relative flex flex-col gap-3 rounded-[10px] border bg-surface p-4 shadow-elev-1 transition-colors duration-fast",
            isEditing
              ? "border-accent-strong ring-2 ring-accent/15"
              : "border-hairline hover:border-hairline-strong hover:shadow-elev-2",
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent-strong">
              <Icons.Folder size={20} />
            </div>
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
                className="relative z-raised h-8 w-full rounded-md border border-accent-strong bg-surface px-2.5 text-sm text-ink outline-none"
              />
            ) : (
              <h3 className="truncate text-sm font-semibold text-ink">
                <button
                  type="button"
                  onClick={() => onClick(folder)}
                  title={folder.name}
                  className="w-full cursor-pointer truncate text-left after:absolute after:inset-0 after:rounded-[10px] after:content-[''] group-hover:text-accent-strong"
                >
                  {folder.name}
                </button>
              </h3>
            )}
            <p className="mt-0.5 text-xs tabular-nums text-ink-3">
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
      <div
        className={cn(
          "group relative flex items-center gap-3 px-4 py-3 transition-colors duration-fast hover:bg-surface-2/60",
          isEditing && "bg-accent/5",
        )}
      >
        <Icons.Folder size={18} className="shrink-0 text-accent-strong" />

        <div className="min-w-0 flex-1">
          {isEditing ? (
            <input
              ref={inputRef}
              value={editName}
              aria-label="Tên thư mục mới"
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              onClick={(e) => e.stopPropagation()}
              className="relative z-raised h-8 w-full max-w-xs rounded-md border border-accent-strong bg-surface px-2.5 text-sm text-ink outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => onClick(folder)}
              title={folder.name}
              className="block max-w-full cursor-pointer truncate text-left text-sm font-medium text-ink after:absolute after:inset-0 after:content-[''] group-hover:text-accent-strong"
            >
              {folder.name}
            </button>
          )}
        </div>

        <span className="hidden shrink-0 pr-2 text-xs tabular-nums text-ink-3 sm:inline">
          {folder.itemCount ?? 0} mục
        </span>

        {actionButtons}
      </div>
      {confirmModal}
    </>
  );
};
