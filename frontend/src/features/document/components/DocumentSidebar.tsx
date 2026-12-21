import React from "react";
import { Download, Heart, Edit2, Trash2 } from "lucide-react";
import type { FileItem } from "@/features/document/types";
import { Button } from "@shared/components/ui/Button";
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
  const numFmt = new Intl.NumberFormat("vi-VN");

  return (
    <aside className="w-full lg:w-[320px] shrink-0 flex flex-col gap-4">
      <div className="bg-[var(--bg-surface)] p-5 rounded-2xl border border-[var(--rule)] space-y-5">
        <h2 className="text-[15px] font-semibold text-[var(--ink-1)]">
          Chi tiết tài liệu
        </h2>

        <dl className="divide-y divide-[var(--rule)] text-[13px]">
          <div className="py-2.5 flex justify-between gap-3">
            <dt className="text-[var(--ink-3)]">Dung lượng</dt>
            <dd className="font-medium text-[var(--ink-1)] tabular-nums">
              {file.size || "—"}
            </dd>
          </div>
          {file.fileExtension ? (
            <div className="py-2.5 flex justify-between gap-3">
              <dt className="text-[var(--ink-3)]">Định dạng</dt>
              <dd className="font-medium text-[var(--ink-1)] uppercase">
                {file.fileExtension}
              </dd>
            </div>
          ) : null}
          <div className="py-2.5 flex justify-between gap-3">
            <dt className="text-[var(--ink-3)]">Lượt tải</dt>
            <dd className="font-medium text-[var(--ink-1)] tabular-nums">
              {numFmt.format(file.downloads ?? 0)}
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-3">
            <dt className="text-[var(--ink-3)]">Lượt thích</dt>
            <dd className="font-medium text-[var(--ink-1)] tabular-nums">
              {numFmt.format(file.likes ?? 0)}
            </dd>
          </div>
        </dl>

        <div className="pt-4 border-t border-[var(--rule)] space-y-1.5">
          <h3 className="text-[12px] font-medium text-[var(--ink-3)]">Mô tả</h3>
          <p className="text-[13px] text-[var(--ink-2)] leading-5 whitespace-pre-line">
            {file.description?.trim() || "Chưa có mô tả cho tài liệu này."}
          </p>
        </div>

        <div className="pt-4 border-t border-[var(--rule)] space-y-2">
          <h3 className="text-[12px] font-medium text-[var(--ink-3)]">Từ khóa</h3>
          {file.tags && file.tags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {file.tags.map((tag, index) => (
                <Badge key={`${tag}-${index}`} tone="neutral">
                  {tag.startsWith("#") ? tag : `#${tag}`}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-[12px] text-[var(--ink-3)]">Chưa có từ khóa.</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Button
          variant="accent"
          size="md"
          onClick={onDownload}
          className="w-full rounded-[10px]"
        >
          <Download size={16} aria-hidden="true" />
          Tải xuống
        </Button>

        <Button
          variant="secondary"
          size="md"
          onClick={onToggleLike}
          className="w-full rounded-[10px]"
        >
          <Heart
            size={16}
            className={file.isLiked ? "fill-current text-[var(--red-text)]" : ""}
            aria-hidden="true"
          />
          {file.isLiked ? "Đã lưu yêu thích" : "Lưu vào yêu thích"}
        </Button>

        {onEdit || onDelete ? (
          <div className="grid grid-cols-2 gap-2 pt-1">
            {onEdit ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={onEdit}
                className="rounded-[10px]"
              >
                <Edit2 size={14} aria-hidden="true" />
                Đổi tên
              </Button>
            ) : null}
            {onDelete ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={onDelete}
                className="rounded-[10px] text-[var(--red-text)] hover:bg-[var(--red-fill)]"
              >
                <Trash2 size={14} aria-hidden="true" />
                Xóa
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </aside>
  );
};
