import React from "react";
import { Icons, DocumentIcon } from "@shared/components/icons";
import { Badge, Card, type BadgeVariant } from "@shared/components/ui";
import type { ProfileDocument } from "../types";

function getVariant(ext: string): BadgeVariant {
  switch (ext) {
    case "docx":
    case "doc":
      return "info";
    case "pptx":
    case "ppt":
      return "warning";
    case "xls":
    case "xlsx":
      return "success";
    case "pdf":
      return "danger";
    default:
      return "neutral";
  }
}

export const ProfileDocumentCard: React.FC<{
  doc: ProfileDocument;
  onClick?: () => void;
}> = ({ doc, onClick }) => {
  const ext = (doc.extension || "").toLowerCase();
  const fmt = new Intl.NumberFormat("vi-VN");

  return (
    <Card
      as="article"
      interactive
      className="group relative flex flex-col justify-between overflow-hidden p-4"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="grid size-8 place-items-center rounded-ui-control border border-hairline bg-canvas-subtle">
              <DocumentIcon extension={ext || "file"} size={18} />
            </div>
            <Badge variant={getVariant(ext)}>{(ext || "Tệp").toUpperCase()}</Badge>
          </div>
          <Icons.ArrowUpRight
            size={15}
            className="text-ink-3 transition-colors group-hover:text-accent-strong"
          />
        </div>

        <div className="min-w-0">
          <h3 className="line-clamp-1 text-sm font-semibold text-ink">
            <button
              type="button"
              onClick={onClick}
              title={doc.name}
              className="w-full cursor-pointer truncate text-left after:absolute after:inset-0 after:rounded-ui-card after:content-[''] group-hover:text-accent-strong"
            >
              {doc.name}
            </button>
          </h3>
          <p className="mt-1 line-clamp-2 min-h-8 text-xs text-ink-2">
            {doc.description || "Chưa có mô tả"}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-4 border-t border-hairline pt-2.5 text-xs tabular-nums text-ink-2">
        <span
          aria-label={`${fmt.format(doc.views)} lượt xem`}
          title="Lượt xem"
          className="inline-flex items-center gap-1"
        >
          <Icons.Eye size={13} className="text-ink-3" />
          {fmt.format(doc.views)}
        </span>

        <span
          aria-label={`${fmt.format(doc.downloads)} lượt tải`}
          title="Lượt tải xuống"
          className="inline-flex items-center gap-1"
        >
          <Icons.Download size={13} className="text-ink-3" />
          {fmt.format(doc.downloads)}
        </span>

        <span
          aria-label={`${fmt.format(doc.likes)} lượt lưu`}
          title="Lượt đánh dấu"
          className="inline-flex items-center gap-1"
        >
          <Icons.Bookmark size={13} className="text-ink-3" />
          {fmt.format(doc.likes)}
        </span>
      </div>
    </Card>
  );
};
