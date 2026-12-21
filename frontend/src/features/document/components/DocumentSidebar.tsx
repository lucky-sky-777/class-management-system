import React from "react";
import { DescriptionList, Icons } from "@/components/lg";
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

  const metaItems = [
    { label: "Dung lượng", value: file.size || "--" },
    ...(file.rawMetadata?.mime_type
      ? [
          {
            label: "Định dạng",
            value: (
              <span className="font-mono text-ui-caption">
                {file.fileExtension?.toUpperCase()}
              </span>
            ),
          },
        ]
      : []),
    { label: "Lượt tải xuống", value: fmt.format(file.downloads ?? 0) },
    { label: "Yêu thích", value: fmt.format(file.likes ?? 0) },
  ];

  return (
    <aside className="flex w-full shrink-0 flex-col gap-app-gap lg:w-80">
      <div className="rounded-ui-card border border-hairline bg-surface p-4">
        <h3 className="mb-2 text-ui-title-3 text-ink">Chi tiết tài liệu</h3>

        <DescriptionList items={metaItems} />

        <div className="mt-4 space-y-1.5 border-t border-hairline pt-4">
          <h4 className="text-ui-subhead text-ink-2">Mô tả</h4>
          <p className="whitespace-pre-line break-words text-ui-callout text-ink-2">
            {file.description?.trim() || "Chưa có mô tả cho tài liệu này."}
          </p>
        </div>

        <div className="mt-4 space-y-2 border-t border-hairline pt-4">
          <h4 className="text-ui-subhead text-ink-2">Từ khóa</h4>
          {file.tags && file.tags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {file.tags.map((tag) => (
                <Badge key={tag} variant="neutral">
                  {tag.startsWith("#") ? tag : `#${tag}`}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-ui-caption text-ink-2">Không có từ khóa</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          onClick={onDownload}
          leftIcon={<Icons.Download size={16} />}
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
            file.isLiked ? (
              <Icons.HeartFilled size={16} className="text-danger-text" />
            ) : (
              <Icons.Heart size={16} />
            )
          }
        >
          {file.isLiked ? "Đã yêu thích" : "Lưu vào yêu thích"}
        </Button>

        {(onEdit || onDelete) && (
          <div className="flex gap-2">
            {onEdit && (
              <Button
                variant="outline"
                size="md"
                fullWidth
                onClick={onEdit}
                leftIcon={<Icons.Edit size={16} />}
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
                leftIcon={<Icons.Trash size={16} />}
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
