import React, { useState, useRef, useEffect } from "react";
import { Icons } from "@shared/components/icons";
import { cn } from "@/lib/cn";
import { Card, ConfirmModal } from "@shared/components/ui";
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
    <div className="relative z-10 flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setEditName(folder.name);
          setIsEditing(true);
        }}
        aria-label={`Đổi tên thư mục ${folder.name}`}
        title="Đổi tên"
        className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-canvas-subtle hover:text-ink"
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
        className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-danger/[0.12] hover:text-danger-text"
      >
        <Icons.Trash size={15} />
      </button>
    </div>
  );

  if (viewMode === "grid") {
    return (
      <>
        <Card
          as="article"
          interactive
          className={cn(
            "group relative flex flex-col gap-3 p-4",
            isEditing && "border-accent-strong ring-2 ring-accent-strong/20",
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="grid size-10 shrink-0 place-items-center rounded-ui-control border border-hairline bg-accent/[0.1] text-accent-strong">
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
                className="relative z-10 h-8 w-full rounded-md border border-accent-strong bg-surface px-2 text-sm text-ink outline-none ring-2 ring-accent-strong/20"
              />
            ) : (
              <h3 className="truncate text-sm font-semibold text-ink">
                <button
                  type="button"
                  onClick={() => onClick(folder)}
                  title={folder.name}
                  className="w-full cursor-pointer truncate text-left after:absolute after:inset-0 after:rounded-ui-card after:content-[''] group-hover:text-accent-strong"
                >
                  {folder.name}
                </button>
              </h3>
            )}
            <p className="mt-1 text-xs tabular-nums text-ink-2">
              {folder.itemCount ?? 0} mục
            </p>
          </div>
        </Card>
        {confirmModal}
      </>
    );
  }

  return (
    <>
      <div
        className={cn(
          "group relative flex items-center gap-3 px-4 py-3 transition-colors hover:bg-canvas-subtle",
          isEditing && "bg-accent/[0.1]",
        )}
      >
        <Icons.Folder size={19} className="shrink-0 text-accent-strong" />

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
              className="relative z-10 h-8 w-full max-w-xs rounded-md border border-accent-strong bg-surface px-2 text-sm text-ink outline-none ring-2 ring-accent-strong/20"
            />
          ) : (
            <button
              type="button"
              onClick={() => onClick(folder)}
              title={folder.name}
              className="block max-w-full cursor-pointer truncate text-left text-sm font-semibold text-ink after:absolute after:inset-0 after:content-[''] group-hover:text-accent-strong"
            >
              {folder.name}
            </button>
          )}
        </div>

        <span className="hidden shrink-0 pr-2 text-xs tabular-nums text-ink-2 sm:inline">
          {folder.itemCount ?? 0} mục
        </span>

        {actionButtons}
      </div>
      {confirmModal}
    </>
  );
};
