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
import { Badge } from "@shared/components/ui/Badge";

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
    <aside className="w-full lg:w-[300px] xl:w-[340px] shrink-0 flex flex-col gap-4">
      <div className="surface-card p-5">
        <h3 className="text-[15px] font-semibold text-[var(--ink-1)] tracking-[-0.01em] mb-4">
          Chi tiết tài liệu
        </h3>

        <dl className="space-y-3 text-[13px] tabular-nums">
          <div className="flex justify-between items-center">
            <dt className="flex items-center gap-2 text-[var(--ink-2)]">
              <HardDrive size={15} strokeWidth={1.75} className="text-[var(--ink-3)]" aria-hidden="true" />
              <span>Dung lượng</span>
            </dt>
            <dd className="font-medium text-[var(--ink-1)]">{file.size || "--"}</dd>
          </div>

          {file.rawMetadata?.mime_type ? (
            <div className="flex justify-between items-center">
              <dt className="flex items-center gap-2 text-[var(--ink-2)]">
                <FileCode size={15} strokeWidth={1.75} className="text-[var(--ink-3)]" aria-hidden="true" />
                <span>Định dạng</span>
              </dt>
              <dd className="font-mono text-[12px] font-medium text-[var(--ink-1)] uppercase">
                {file.fileExtension}
              </dd>
            </div>
          ) : null}

          <div className="flex justify-between items-center">
            <dt className="flex items-center gap-2 text-[var(--ink-2)]">
              <Download size={15} strokeWidth={1.75} className="text-[var(--ink-3)]" aria-hidden="true" />
              <span>Lượt tải</span>
            </dt>
            <dd className="font-medium text-[var(--ink-1)]">{file.downloads ?? 0}</dd>
          </div>

          <div className="flex justify-between items-center">
            <dt className="flex items-center gap-2 text-[var(--ink-2)]">
              <Heart
                size={15}
                strokeWidth={1.75}
                className={
                  file.isLiked
                    ? "fill-[var(--red-text)] text-[var(--red-text)]"
                    : "text-[var(--ink-3)]"
                }
                aria-hidden="true"
              />
              <span>Yêu thích</span>
            </dt>
            <dd className="font-medium text-[var(--ink-1)]">{file.likes ?? 0}</dd>
          </div>
        </dl>

        <hr className="my-4 border-[var(--rule)]" />

        <div className="mb-4">
          <h4 className="text-[12px] font-medium text-[var(--ink-3)] mb-1.5">
            Mô tả
          </h4>
          <p className="text-[13px] text-[var(--ink-2)] leading-relaxed whitespace-pre-line">
            {file.description?.trim() || "Chưa có mô tả cho tài liệu này."}
          </p>
        </div>

        <div>
          <h4 className="text-[12px] font-medium text-[var(--ink-3)] mb-2">
            Từ khóa
          </h4>
          {file.tags && file.tags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {file.tags.map((tag, index) => (
                <Badge key={`${tag}-${index}`} tone="neutral">
                  {tag.startsWith("#") ? tag : `#${tag}`}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-[12px] text-[var(--ink-4)]">Chưa gắn từ khóa.</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={onDownload}
          className="btn-ui btn-ui-primary w-full h-10 text-[13px]"
        >
          <Download size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Tải xuống tài liệu</span>
        </button>

        <button
          type="button"
          onClick={onToggleLike}
          aria-pressed={Boolean(file.isLiked)}
          className="btn-ui btn-ui-secondary w-full h-10 text-[13px]"
        >
          <Heart
            size={15}
            strokeWidth={1.75}
            className={
              file.isLiked ? "fill-[var(--red-text)] text-[var(--red-text)]" : ""
            }
            aria-hidden="true"
          />
          <span>{file.isLiked ? "Đã lưu yêu thích" : "Lưu vào yêu thích"}</span>
        </button>

        {onEdit || onDelete ? (
          <div className="grid grid-cols-2 gap-2">
            {onEdit ? (
              <button
                type="button"
                onClick={onEdit}
                className="btn-ui btn-ui-secondary w-full"
              >
                <Edit2 size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>Chỉnh sửa</span>
              </button>
            ) : null}

            {onDelete ? (
              <button
                type="button"
                onClick={onDelete}
                className="btn-ui btn-ui-danger w-full"
              >
                <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>Xóa</span>
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </aside>
  );
};
