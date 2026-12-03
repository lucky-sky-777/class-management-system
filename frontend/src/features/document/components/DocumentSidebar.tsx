import React from "react";
import {
  HardDrive,
  Download,
  Heart,
  Edit2,
  Trash2,
  FileCode,
} from "lucide-react";
import type { FileItem } from "@/features/document/types";
import { Button } from "@shared/components/Button";

interface DocumentSidebarProps {
  file: FileItem;
  classId?: string | number;
  onDownload: () => void;
  onToggleLike: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export const DocumentSidebar: React.FC<DocumentSidebarProps> = ({
  file,
  onDownload,
  onToggleLike,
  onEdit,
  onDelete,
}) => {
  return (
    <aside className="w-full lg:w-[320px] xl:w-[350px] shrink-0 flex flex-col gap-5">
      <div className="card p-5 space-y-5">
        <h3 className="font-serif font-semibold text-[var(--ink-1)] text-base">
          Chi tiết tài liệu
        </h3>

        <div className="flex flex-col gap-3 text-sm">
          <div className="flex justify-between items-center gap-2">
            <span className="flex items-center gap-2 text-[var(--ink-2)]">
              <HardDrive size={16} className="text-[var(--ink-3)]" aria-hidden="true" />
              Dung lượng
            </span>
            <span className="font-semibold text-[var(--ink-1)] tabular-nums">
              {file.size || "—"}
            </span>
          </div>

          {file.rawMetadata?.mime_type && (
            <div className="flex justify-between items-center gap-2">
              <span className="flex items-center gap-2 text-[var(--ink-2)]">
                <FileCode size={16} className="text-[var(--ink-3)]" aria-hidden="true" />
                Định dạng
              </span>
              <span className="font-mono font-semibold text-[var(--ink-1)] uppercase text-xs">
                {file.fileExtension}
              </span>
            </div>
          )}

          <div className="flex justify-between items-center gap-2">
            <span className="flex items-center gap-2 text-[var(--ink-2)]">
              <Download size={16} className="text-[var(--ink-3)]" aria-hidden="true" />
              Lượt tải xuống
            </span>
            <span className="font-semibold text-[var(--ink-1)] tabular-nums">
              {file.downloads ?? 0}
            </span>
          </div>

          <div className="flex justify-between items-center gap-2">
            <span className="flex items-center gap-2 text-[var(--ink-2)]">
              <Heart
                size={16}
                className={
                  file.isLiked
                    ? "fill-[var(--red)] text-[var(--red)]"
                    : "text-[var(--ink-3)]"
                }
                aria-hidden="true"
              />
              Yêu thích
            </span>
            <span className="font-semibold text-[var(--ink-1)] tabular-nums">
              {file.likes ?? 0}
            </span>
          </div>
        </div>

        <hr />

        <div>
          <h4 className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-wider mb-2">
            Mô tả
          </h4>
          <p className="text-sm text-[var(--ink-2)] leading-relaxed whitespace-pre-line break-words">
            {file.description?.trim() || "Chưa có mô tả cho tài liệu này."}
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-wider mb-2">
            Từ khóa
          </h4>
          {file.tags && file.tags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {file.tags.map((tag, index) => (
                <span key={index} className="pill pill-blue text-xs">
                  {tag.startsWith("#") ? tag : `#${tag}`}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--ink-3)]">Không có từ khóa</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <Button
          variant="primary"
          size="lg"
          onClick={onDownload}
          leftIcon={<Download size={17} />}
          className="w-full"
        >
          Tải xuống tài liệu
        </Button>

        <Button
          variant="secondary"
          size="lg"
          onClick={onToggleLike}
          leftIcon={
            <Heart
              size={17}
              className={
                file.isLiked ? "fill-[var(--red)] text-[var(--red)]" : ""
              }
            />
          }
          className="w-full"
        >
          {file.isLiked ? "Đã yêu thích" : "Lưu vào yêu thích"}
        </Button>

        {(onEdit || onDelete) && (
          <div className="flex gap-2.5">
            {onEdit && (
              <Button
                variant="secondary"
                size="md"
                onClick={onEdit}
                leftIcon={<Edit2 size={15} />}
                className="flex-1"
              >
                Chỉnh sửa
              </Button>
            )}
            {onDelete && (
              <Button
                variant="danger"
                size="md"
                onClick={onDelete}
                leftIcon={<Trash2 size={15} />}
                className="flex-1"
              >
                Xóa
              </Button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
