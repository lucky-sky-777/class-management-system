import React from "react";
import { Badge, Icons, type Tone } from "@/components/lg";
import type { ProfileDocument } from "../types";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";

function getTone(ext: string): Tone {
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
    <article
      className="group relative flex flex-col overflow-hidden rounded-ui-card border border-hairline bg-surface transition-colors duration-fast hover:border-hairline-strong"
    >
      <div className="relative flex h-24 w-full items-center justify-center border-b border-hairline bg-surface-2 p-4">
        <DocumentIcon extension={ext || "file"} size={28} />
        <div className="absolute top-3 right-3">
          <Badge tone={getTone(ext)} dot={false}>
            {(ext || "Tệp").toUpperCase()}
          </Badge>
        </div>
      </div>

      <div className="flex w-full min-w-0 flex-1 flex-col justify-between gap-3 p-4">
        <div className="min-w-0">
          <h3 className="line-clamp-1 text-ui-headline text-ink">
            <button
              type="button"
              onClick={onClick}
              title={doc.name}
              className="w-full truncate text-left after:absolute after:inset-0 after:rounded-ui-card after:content-[''] group-hover:text-accent-strong"
            >
              {doc.name}
            </button>
          </h3>
          <p className="mt-1 line-clamp-2 min-h-8 text-ui-caption text-ink-2">
            {doc.description || "Chưa có mô tả"}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-hairline pt-2.5 text-ui-caption tabular-nums text-ink-2">
          <span
            aria-label={`${fmt.format(doc.views)} lượt xem`}
            title="Lượt xem"
            className="inline-flex items-center gap-1"
          >
            <Icons.Eye size={14} />
            {fmt.format(doc.views)}
          </span>

          <span
            aria-label={`${fmt.format(doc.downloads)} lượt tải`}
            title="Lượt tải xuống"
            className="inline-flex items-center gap-1"
          >
            <Icons.Download size={14} />
            {fmt.format(doc.downloads)}
          </span>

          <span
            aria-label={`${fmt.format(doc.likes)} lượt lưu`}
            title="Lượt đánh dấu"
            className="inline-flex items-center gap-1"
          >
            <Icons.Heart size={14} />
            {fmt.format(doc.likes)}
          </span>
        </div>
      </div>
    </article>
  );
};
