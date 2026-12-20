import React, { useState, useRef, useEffect } from "react";
import { Button, Icons, UICard } from "@/components/lg";
import { Modal } from "@shared/components/ui/Modal";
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
  const [confirmDelete, setConfirmDelete] = useState(false);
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

  const renderDeleteModal = () => (
    <Modal
      isOpen={confirmDelete}
      onClose={() => setConfirmDelete(false)}
      title="Xóa thư mục?"
      footer={
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="ui"
            onClick={() => setConfirmDelete(false)}
          >
            Hủy
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="ui"
            onClick={() => {
              setConfirmDelete(false);
              onDelete(folder.id);
            }}
          >
            Xóa thư mục
          </Button>
        </div>
      }
    >
      <p className="text-ui-body text-ink-2">
        Bạn có chắc chắn muốn xóa thư mục{" "}
        <span className="font-medium text-ink">"{folder.name}"</span> và toàn bộ nội dung
        bên trong không?
      </p>
    </Modal>
  );

  if (viewMode === "grid") {
    return (
      <>
        <UICard
          as="article"
          className="group flex cursor-pointer flex-col gap-3 transition-colors hover:bg-ink/[0.02]"
        >
          <div onClick={() => !isEditing && onClick(folder)} className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="grid size-10 place-items-center rounded-ui-control bg-surface-2 text-accent-strong">
                <Icons.Folder size={22} />
              </div>

              {!isEditing && (
                <div className="flex items-center gap-0.5 sm:opacity-0 sm:group-hover:opacity-100">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-ui"
                    aria-label="Đổi tên"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsEditing(true);
                    }}
                  >
                    <Icons.Edit size={16} />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-ui"
                    aria-label="Xóa thư mục"
                    className="text-ink-2 hover:text-danger-text"
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmDelete(true);
                    }}
                  >
                    <Icons.Trash size={16} />
                  </Button>
                </div>
              )}
            </div>

            <div>
              {isEditing ? (
                <div className="lg-ui-input" onClick={(e) => e.stopPropagation()}>
                  <input
                    ref={inputRef}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onBlur={handleSave}
                    onKeyDown={handleKeyDown}
                  />
                </div>
              ) : (
                <h4
                  className="truncate text-ui-headline text-ink transition-colors group-hover:text-accent-strong"
                  title={folder.name}
                >
                  {folder.name}
                </h4>
              )}
              <p className="mt-0.5 text-ui-subhead tabular-nums text-ink-2">
                {folder.itemCount} mục
              </p>
            </div>
          </div>
        </UICard>
        {renderDeleteModal()}
      </>
    );
  }

  return (
    <>
      <div
        onClick={() => !isEditing && onClick(folder)}
        className="group flex cursor-pointer items-center gap-3 px-card-ui py-2.5 transition-colors hover:bg-ink/[0.025]"
      >
        <div className="grid size-9 shrink-0 place-items-center rounded-ui-control bg-surface-2 text-accent-strong">
          <Icons.Folder size={18} />
        </div>

        <div className="min-w-0 flex-1">
          {isEditing ? (
            <div className="lg-ui-input max-w-sm" onClick={(e) => e.stopPropagation()}>
              <input
                ref={inputRef}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleKeyDown}
              />
            </div>
          ) : (
            <h4 className="truncate text-ui-headline text-ink" title={folder.name}>
              {folder.name}
            </h4>
          )}
        </div>

        <span className="hidden text-ui-subhead tabular-nums text-ink-2 sm:inline">
          {folder.itemCount} mục
        </span>

        {!isEditing && (
          <div className="flex shrink-0 items-center gap-0.5 sm:opacity-0 sm:group-hover:opacity-100">
            <Button
              type="button"
              variant="ghost"
              size="icon-ui"
              aria-label="Đổi tên"
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
              }}
            >
              <Icons.Edit size={16} />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-ui"
              aria-label="Xóa thư mục"
              className="text-ink-2 hover:text-danger-text"
              onClick={(e) => {
                e.stopPropagation();
                setConfirmDelete(true);
              }}
            >
              <Icons.Trash size={16} />
            </Button>
          </div>
        )}
      </div>
      {renderDeleteModal()}
    </>
  );
};
