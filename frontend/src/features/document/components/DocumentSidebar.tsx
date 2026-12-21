import React from "react";
import * as Icons from "@/components/lg/icons";
import { Badge, Button, Card, CardBody, CardHeader } from "@shared/components/ui";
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
              <span className="font-mono text-xs">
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
    <aside className="flex w-full shrink-0 flex-col gap-3 lg:w-80">
      <Card>
        <CardHeader>
          <h3 className="text-sm font-semibold text-ink">Chi tiết tài liệu</h3>
        </CardHeader>
        <CardBody className="space-y-4">
          <dl className="divide-y divide-hairline">
            {metaItems.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-4 py-2 first:pt-0 last:pb-0"
              >
                <dt className="text-xs text-ink-3">{item.label}</dt>
                <dd className="text-xs font-medium tabular-nums text-ink">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="space-y-1.5 border-t border-hairline pt-3.5">
            <h4 className="text-xs font-medium text-ink-3">Mô tả</h4>
            <p className="whitespace-pre-line break-words text-xs leading-relaxed text-ink-2">
              {file.description?.trim() || "Chưa có mô tả cho tài liệu này."}
            </p>
          </div>

          <div className="space-y-2 border-t border-hairline pt-3.5">
            <h4 className="text-xs font-medium text-ink-3">Từ khóa</h4>
            {file.tags && file.tags.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {file.tags.map((tag) => (
                  <Badge key={tag} variant="neutral">
                    {tag.startsWith("#") ? tag : `#${tag}`}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-ink-3">Không có từ khóa</p>
            )}
          </div>
        </CardBody>
      </Card>

      <div className="flex flex-col gap-2">
        <Button
          variant="primary"
          size="md"
          fullWidth
          onClick={onDownload}
          leftIcon={<Icons.Download size={16} />}
        >
          Tải xuống tài liệu
        </Button>

        <Button
          variant="outline"
          size="md"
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
          {file.isLiked ? "Đã lưu vào yêu thích" : "Lưu vào yêu thích"}
        </Button>

        {(onEdit || onDelete) && (
          <div className="flex gap-2">
            {onEdit && (
              <Button
                variant="outline"
                size="sm"
                fullWidth
                onClick={onEdit}
                leftIcon={<Icons.Edit size={15} />}
              >
                Chỉnh sửa
              </Button>
            )}
            {onDelete && (
              <Button
                variant="danger"
                size="sm"
                fullWidth
                onClick={onDelete}
                leftIcon={<Icons.Trash size={15} />}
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
