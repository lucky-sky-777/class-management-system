import React from "react";
import { HardDrive, Download, Heart, Edit2, Trash2, FileCode } from "lucide-react";
import { Badge, Button } from "@shared/components/ui";
import type { FileItem } from "@/features/document/types";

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
  const fmt = new Intl.NumberFormat("vi-VN");

  return (
    <aside className="w-full lg:w-[320px] xl:w-[350px] shrink-0 flex flex-col gap-4">
      <div className="bg-[var(--bg-surface)] p-5 rounded-[var(--r-xl)] border border-[var(--rule)] space-y-5">
        <h3 className="font-bold text-[var(--ink-1)] text-base">
          Chi tiết tài liệu
        </h3>

        <dl className="space-y-3 text-sm">
          <div className="flex justify-between items-center gap-3">
            <dt className="flex items-center gap-2 text-[var(--ink-2)]">
              <HardDrive size={16} className="text-[var(--ink-3)]" aria-hidden="true" />
              <span>Dung lượng</span>
            </dt>
            <dd className="font-semibold text-[var(--ink-1)] tabular-nums">
              {file.size || "--"}
            </dd>
          </div>

          {file.rawMetadata?.mime_type && (
            <div className="flex justify-between items-center gap-3">
              <dt className="flex items-center gap-2 text-[var(--ink-2)]">
                <FileCode size={16} className="text-[var(--ink-3)]" aria-hidden="true" />
                <span>Định dạng</span>
              </dt>
              <dd className="font-semibold text-[var(--ink-1)] uppercase font-mono text-xs">
                {file.fileExtension}
              </dd>
            </div>
          )}

          <div className="flex justify-between items-center gap-3">
            <dt className="flex items-center gap-2 text-[var(--ink-2)]">
              <Download size={16} className="text-[var(--ink-3)]" aria-hidden="true" />
              <span>Lượt tải xuống</span>
            </dt>
            <dd className="font-semibold text-[var(--ink-1)] tabular-nums">
              {fmt.format(file.downloads ?? 0)}
            </dd>
          </div>

          <div className="flex justify-between items-center gap-3">
            <dt className="flex items-center gap-2 text-[var(--ink-2)]">
              <Heart
                size={16}
                aria-hidden="true"
                className={file.isLiked ? "fill-rose-500 text-rose-500" : "text-[var(--ink-3)]"}
              />
              <span>Yêu thích</span>
            </dt>
            <dd className="font-semibold text-[var(--ink-1)] tabular-nums">
              {fmt.format(file.likes ?? 0)}
            </dd>
          </div>
        </dl>

        <hr className="border-[var(--rule)]" />

        <div className="space-y-1.5">
          <h4 className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-wider">
            Mô tả
          </h4>
          <p className="text-sm text-[var(--ink-2)] leading-relaxed whitespace-pre-line break-words">
            {file.description?.trim() || "Chưa có mô tả cho tài liệu này."}
          </p>
        </div>

        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-wider">
            Từ khóa
          </h4>
          {file.tags && file.tags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {file.tags.map((tag) => (
                <Badge key={tag} variant="primary" size="md">
                  {tag.startsWith("#") ? tag : `#${tag}`}
                </Badge>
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
          fullWidth
          onClick={onDownload}
          leftIcon={<Download size={16} aria-hidden="true" />}
        >
          Tải xuống tài liệu
        </Button>

        <Button
          variant="outline"
          size="lg"
          fullWidth
          aria-pressed={Boolean(file.isLiked)}
          onClick={onToggleLike}
          leftIcon={
            <Heart
              size={16}
              aria-hidden="true"
              className={file.isLiked ? "fill-rose-500 text-rose-500" : ""}
            />
          }
        >
          {file.isLiked ? "Đã yêu thích" : "Lưu vào yêu thích"}
        </Button>

        {(onEdit || onDelete) && (
          <div className="flex gap-2.5">
            {onEdit && (
              <Button
                variant="outline"
                size="md"
                fullWidth
                onClick={onEdit}
                leftIcon={<Edit2 size={15} aria-hidden="true" />}
              >
                Chỉnh sửa
              </Button>
            )}
            {onDelete && (
              <Button
                variant="danger"
                size="md"
                fullWidth
                onClick={onDelete}
                leftIcon={<Trash2 size={15} aria-hidden="true" />}
              >
                Xóa tài liệu
              </Button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
