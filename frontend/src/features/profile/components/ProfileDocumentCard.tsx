import React from "react";
import * as Icons from "@/components/lg/icons";
import type { ProfileDocument } from "../types";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";
import { Badge, type BadgeVariant } from "@shared/components/ui";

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
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full cursor-pointer flex-col justify-between gap-3 px-4 py-3.5 text-left transition-colors duration-fast hover:bg-surface-2/60 focus-visible:bg-surface-2/60 focus-visible:outline-none sm:flex-row sm:items-center"
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <div className="grid size-9 shrink-0 place-items-center rounded-md bg-surface-2">
          <DocumentIcon extension={ext || "file"} size={20} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              title={doc.name}
              className="max-w-full truncate text-sm font-medium text-ink group-hover:text-accent-strong"
            >
              {doc.name}
            </h3>
            <Badge variant={getVariant(ext)}>
              {(ext || "Tệp").toUpperCase()}
            </Badge>
          </div>
          {doc.description && (
            <p className="mt-0.5 line-clamp-1 text-xs text-ink-2">
              {doc.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-4 pl-12 text-xs tabular-nums text-ink-3 sm:pl-0">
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
    </button>
  );
};
