import React, { useState, useRef, useEffect } from "react";
import { Folder, Edit2, Trash2 } from "lucide-react";
import type { FolderItem } from "@features/document/types";
import { ConfirmModal } from "@shared/components/ui/ConfirmModal";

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
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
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
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      setEditName(folder.name);
      setIsEditing(false);
    }
  };

  const actions = !isEditing && (
    <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity duration-150 shrink-0">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsEditing(true);
        }}
        aria-label={`Đổi tên thư mục ${folder.name}`}
        className="p-1.5 text-[var(--ink-3)] hover:text-[var(--primary-text)] hover:bg-[var(--primary-fill)] rounded-[var(--r-sm)] transition-colors active:scale-95"
        title="Đổi tên"
      >
        <Edit2 size={15} />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setShowDeleteConfirm(true);
        }}
        aria-label={`Xóa thư mục ${folder.name}`}
        className="p-1.5 text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] rounded-[var(--r-sm)] transition-colors active:scale-95"
        title="Xóa thư mục"
      >
        <Trash2 size={15} />
      </button>
    </div>
  );

  const confirmModal = (
    <ConfirmModal
      isOpen={showDeleteConfirm}
      onClose={() => setShowDeleteConfirm(false)}
      onConfirm={() => {
        onDelete(folder.id);
        setShowDeleteConfirm(false);
      }}
      title="Xóa thư mục"
      description={`Bạn có chắc chắn muốn xóa thư mục “${folder.name}” và toàn bộ nội dung bên trong không?`}
      confirmText="Xóa thư mục"
      variant="danger"
    />
  );

  if (viewMode === "grid") {
    return (
      <>
        <div
          onClick={() => !isEditing && onClick(folder)}
          onKeyDown={(e) => {
            if (!isEditing && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              onClick(folder);
            }
          }}
          role="button"
          tabIndex={0}
          className={`bg-[var(--bg-surface)] border ${
            isEditing
              ? "border-[var(--primary)] shadow-[var(--shadow-md)]"
              : "border-[var(--rule)] shadow-[var(--shadow-xs)]"
          } rounded-[var(--r-xl)] p-4 flex flex-col gap-3 hover:border-[var(--rule-md)] hover:shadow-[var(--shadow-md)] hover-lift cursor-pointer transition-[border-color,box-shadow,transform] duration-150 group relative`}
        >
          <div className="flex justify-between items-start gap-2">
            <Folder
              className="text-[var(--sky)] shrink-0"
              fill="currentColor"
              size={32}
              aria-hidden="true"
            />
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
                className="w-full text-sm font-semibold text-[var(--ink-1)] border border-[var(--primary)] rounded-[var(--r-sm)] px-2 py-1 outline-none bg-[var(--bg-surface-2)]"
              />
            ) : (
              <h3
                className="font-sans font-semibold text-sm text-[var(--ink-1)] truncate"
                title={folder.name}
              >
                {folder.name}
              </h3>
            )}
            <p className="text-xs text-[var(--ink-3)] mt-1 tabular-nums">
              {folder.itemCount} mục
            </p>
          </div>
        </div>
        {confirmModal}
      </>
    );
  }

  return (
    <>
      <div
        onClick={() => !isEditing && onClick(folder)}
        onKeyDown={(e) => {
          if (!isEditing && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onClick(folder);
          }
        }}
        role="button"
        tabIndex={0}
        className={`px-4 py-3 flex items-center gap-3.5 cursor-pointer transition-colors group ${
          isEditing
            ? "bg-[var(--primary-fill)]"
            : "bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-2)]"
        }`}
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
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[300px] text-sm font-medium text-[var(--ink-1)] border border-[var(--primary)] rounded-[var(--r-sm)] px-2 py-1 outline-none bg-[var(--bg-surface)]"
            />
          ) : (
            <h3
              className="font-sans font-medium text-sm text-[var(--ink-1)] truncate"
              title={folder.name}
            >
              {folder.name}
            </h3>
          )}
        </div>

        <span className="hidden sm:inline text-xs text-[var(--ink-3)] shrink-0 tabular-nums">
          {folder.itemCount} mục
        </span>

        {actions}
      </div>
      {confirmModal}
    </>
  );
};
