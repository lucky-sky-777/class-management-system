import React, { useState, useRef, useEffect } from "react";
import { Badge, Button, Icons, UICard } from "@/components/lg";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";
import { Modal } from "@shared/components/ui/Modal";
import { classDocumentsAPI } from "@/features/document/api";
import type { FileItem } from "@/features/document/types";
import { cn } from "@/lib/cn";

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
  const fileExtObj = file as unknown as {
    fileName?: string;
    created_at?: string;
    creator_display_name?: string;
    fileType?: string;
    is_bookmarked?: boolean;
  };
  const fileName = file.name || fileExtObj.fileName || "Tài liệu không tên";
  const uploadDate = file.uploadDate || fileExtObj.created_at || "";
  const uploader = file.uploader || fileExtObj.creator_display_name || "";
  const rawExt = (
    file.fileExtension ||
    fileExtObj.fileType ||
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

  const initialLiked = Boolean(file.isLiked ?? fileExtObj.is_bookmarked ?? false);
  const [isLiked, setIsLiked] = useState<boolean>(initialLiked);
  const [isLiking, setIsLiking] = useState(false);

  useEffect(() => {
    setIsLiked(Boolean(file.isLiked ?? fileExtObj.is_bookmarked ?? false));
  }, [file.isLiked, fileExtObj.is_bookmarked]);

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
      <div className="flex shrink-0 items-center gap-0.5">
        {onEdit && (
          <Button
            type="button"
            variant="ghost"
            size="icon-ui"
            onClick={handleStartEdit}
            aria-label="Đổi tên"
            className="sm:opacity-0 sm:group-hover:opacity-100"
          >
            <Icons.Edit size={16} />
          </Button>
        )}

        {onDelete && (
          <Button
            type="button"
            variant="ghost"
            size="icon-ui"
            onClick={(e) => {
              e.stopPropagation();
              setIsConfirmDeleteOpen(true);
            }}
            aria-label="Xóa tệp"
            className="text-ink-2 hover:text-danger-text sm:opacity-0 sm:group-hover:opacity-100"
          >
            <Icons.Trash size={16} />
          </Button>
        )}

        <Button
          type="button"
          variant="ghost"
          size="icon-ui"
          disabled={isLiking}
          onClick={handleLikeClick}
          aria-label={isLiked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
          className={cn(
            isLiked
              ? "text-danger-text opacity-100"
              : "text-ink-2 hover:text-danger-text sm:opacity-0 sm:group-hover:opacity-100",
          )}
        >
          {isLiked ? <Icons.HeartFilled size={16} /> : <Icons.Heart size={16} />}
        </Button>
      </div>
    );

  const renderDeleteModal = () => (
    <Modal
      isOpen={isConfirmDeleteOpen}
      onClose={() => setIsConfirmDeleteOpen(false)}
      title="Xóa tài liệu?"
      footer={
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="ui"
            onClick={() => setIsConfirmDeleteOpen(false)}
          >
            Hủy
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="ui"
            onClick={() => {
              setIsConfirmDeleteOpen(false);
              onDelete?.(file.id);
            }}
          >
            Xóa tệp
          </Button>
        </div>
      }
    >
      <p className="text-ui-body text-ink-2">
        Bạn có chắc chắn muốn xóa{" "}
        <span className="break-all font-medium text-ink">"{fileName}"</span> không?
        Hành động này không thể hoàn tác.
      </p>
    </Modal>
  );

  if (isList) {
    return (
      <>
        <div
          onClick={() => !isEditing && onClick()}
          className="group flex w-full cursor-pointer items-center justify-between gap-4 px-card-ui py-2.5 transition-colors hover:bg-ink/[0.025]"
        >
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="grid size-9 shrink-0 place-items-center rounded-ui-control bg-surface-2">
              <DocumentIcon
                extension={file.fileExtension || fileExtObj.fileType || ""}
                size={20}
              />
            </div>

            {isEditing ? (
              <div className="lg-ui-input max-w-md" onClick={(e) => e.stopPropagation()}>
                <input
                  ref={inputRef}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onBlur={handleSave}
                  onKeyDown={handleKeyDown}
                />
              </div>
            ) : (
              <div className="flex min-w-0 items-center gap-2">
                <h4
                  className="truncate text-ui-headline text-ink transition-colors group-hover:text-accent-strong"
                  title={fileName}
                >
                  {fileName}
                </h4>
                {rawExt && (
                  <span className="max-md:hidden shrink-0">
                    <Badge tone="neutral" dot={false}>
                      {rawExt}
                    </Badge>
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <p className="hidden text-ui-subhead text-ink-2 sm:block">
              {[uploader, uploadDate].filter(Boolean).join(" · ")}
            </p>
            {renderActions()}
          </div>
        </div>
        {renderDeleteModal()}
      </>
    );
  }

  return (
    <>
      <UICard
        as="article"
        className="group flex cursor-pointer flex-col justify-between gap-4 transition-colors hover:bg-ink/[0.02]"
      >
        <div onClick={() => !isEditing && onClick()} className="flex flex-1 flex-col gap-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="grid size-10 shrink-0 place-items-center rounded-ui-control bg-surface-2">
                <DocumentIcon
                  extension={file.fileExtension || fileExtObj.fileType || ""}
                  size={22}
                />
              </div>
              {rawExt && (
                <Badge tone="neutral" dot={false}>
                  {rawExt}
                </Badge>
              )}
            </div>

            {renderActions()}
          </div>

          <div className="mt-auto flex flex-col gap-2">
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
                className="line-clamp-1 text-ui-headline text-ink transition-colors group-hover:text-accent-strong"
                title={fileName}
              >
                {fileName}
              </h4>
            )}

            <div className="flex items-center justify-between gap-2 border-t border-hairline pt-2 text-ui-subhead text-ink-2">
              <span className="truncate">{uploader || "Thành viên"}</span>
              {uploadDate && <span className="shrink-0 tabular-nums">{uploadDate}</span>}
            </div>
          </div>
        </div>
      </UICard>
      {renderDeleteModal()}
    </>
  );
};
