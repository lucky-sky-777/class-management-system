import React from "react";
import {
  Badge,
  Button,
  DescriptionList,
  Icons,
  UICard,
  UICardHeader,
} from "@/components/lg";
import type { FileItem } from "@/features/document/types";
import { cn } from "@/lib/cn";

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
  const details = [
    { label: "Dung lượng", value: file.size || "—" },
    ...(file.rawMetadata?.mime_type
      ? [{ label: "Định dạng", value: file.fileExtension?.toUpperCase() || "—" }]
      : []),
    { label: "Lượt tải xuống", value: file.downloads ?? 0 },
    { label: "Yêu thích", value: file.likes ?? 0 },
  ];

  return (
    <div className="flex w-full shrink-0 flex-col gap-app-gap lg:w-[21rem]">
      <UICard>
        <UICardHeader title="Chi tiết tài liệu" />

        <DescriptionList items={details} />

        <div className="mt-4 border-t border-hairline pt-4">
          <h4 className="mb-1.5 text-ui-subhead text-ink-2">Mô tả</h4>
          <p className="whitespace-pre-line text-ui-callout text-ink">
            {file.description?.trim() || "Chưa có mô tả cho tài liệu này."}
          </p>
        </div>

        <div className="mt-4 border-t border-hairline pt-4">
          <h4 className="mb-2 text-ui-subhead text-ink-2">Từ khóa</h4>
          {file.tags && file.tags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {file.tags.map((tag, index) => (
                <Badge key={index} tone="info" dot={false}>
                  {tag.startsWith("#") ? tag : `#${tag}`}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-ui-callout text-ink-2">Không có từ khóa</p>
          )}
        </div>
      </UICard>

      <div className="flex flex-col gap-2">
        <Button type="button" variant="accent" size="ui" className="w-full" onClick={onDownload}>
          <Icons.Download size={16} />
          Tải xuống tài liệu
        </Button>

        <Button
          type="button"
          variant="secondary"
          size="ui"
          className={cn("w-full", file.isLiked && "text-danger-text")}
          onClick={onToggleLike}
        >
          {file.isLiked ? <Icons.HeartFilled size={16} /> : <Icons.Heart size={16} />}
          {file.isLiked ? "Đã yêu thích" : "Lưu vào yêu thích"}
        </Button>

        {(onEdit || onDelete) && (
          <div className="flex gap-2">
            {onEdit && (
              <Button
                type="button"
                variant="secondary"
                size="ui"
                className="flex-1"
                onClick={onEdit}
              >
                <Icons.Edit size={16} />
                Chỉnh sửa
              </Button>
            )}
            {onDelete && (
              <Button
                type="button"
                variant="destructive"
                size="ui"
                className="flex-1"
                onClick={onDelete}
              >
                <Icons.Trash size={16} />
                Xóa
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
