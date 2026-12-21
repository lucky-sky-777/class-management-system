import React from "react";
import { Icons, DocumentIcon } from "@shared/components/icons";
import { Avatar, Badge, Card, type BadgeVariant } from "@shared/components/ui";
import type { SearchDocument } from "@features/home-search/types";

export interface DocumentCardProps {
  document: SearchDocument;
  variant?: "binder" | "row";
  onClick?: (id: string | number) => void;
}

function getFileVisual(ext: string): { variant: BadgeVariant; label: string } {
  switch (ext) {
    case "pdf":
      return { variant: "danger", label: "PDF" };
    case "doc":
    case "docx":
      return { variant: "info", label: "Word" };
    case "ppt":
    case "pptx":
      return { variant: "warning", label: "Slide" };
    case "xls":
    case "xlsx":
      return { variant: "success", label: "Excel" };
    default:
      return { variant: "neutral", label: ext ? ext.toUpperCase() : "Tệp" };
  }
}

export const DocumentCard: React.FC<DocumentCardProps> = ({
  document,
  variant = "binder",
  onClick,
}) => {
  const ext = document.fileExtension?.toLowerCase() || "";
  const visual = getFileVisual(ext);
  const downloads = Number(document.downloads) || 0;
  const formattedDownloads = new Intl.NumberFormat("vi-VN").format(downloads);

  if (variant === "binder") {
    return (
      <Card
        as="article"
        interactive
        padded
        className="group relative flex min-h-44 flex-col justify-between"
      >
        <div className="min-w-0 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <DocumentIcon extension={ext} size={20} />
              <Badge variant={visual.variant}>{visual.label}</Badge>
            </div>
            <Icons.ArrowUpRight
              size={16}
              className="shrink-0 text-ink-3 transition-colors group-hover:text-accent-strong"
            />
          </div>

          <h3 className="line-clamp-2 break-words text-sm font-semibold leading-snug text-ink">
            <button
              type="button"
              onClick={() => onClick?.(document.id)}
              className="cursor-pointer text-left after:absolute after:inset-0 after:rounded-ui-card after:content-[''] focus-visible:outline-none group-hover:text-accent-strong"
            >
              {document.title}
            </button>
          </h3>
        </div>

        <div className="mt-4 min-w-0 space-y-2.5 border-t border-hairline pt-3 text-xs">
          {document.category && (
            <div className="flex min-w-0 items-center gap-1.5 text-ink-2">
              <Icons.Folder size={13} className="shrink-0 text-ink-3" />
              <span className="truncate">{document.category}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <Avatar name={document.author || "U"} size="xs" />
              <span className="truncate text-ink-2">{document.author}</span>
            </div>

            <span
              aria-label={`${formattedDownloads} lượt tải`}
              className="inline-flex shrink-0 items-center gap-1 tabular-nums text-ink-2"
            >
              <Icons.Download size={13} className="text-ink-3" />
              {formattedDownloads}
            </span>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onClick?.(document.id)}
      className="group flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-canvas-subtle focus-visible:bg-canvas-subtle focus-visible:outline-none"
    >
      <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
        <div className="grid size-9 shrink-0 place-items-center rounded-ui-control border border-hairline bg-canvas-subtle">
          <DocumentIcon extension={ext} size={20} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink group-hover:text-accent-strong">
            {document.title}
          </p>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-2">
            {document.category && (
              <>
                <span className="max-w-44 truncate">{document.category}</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="truncate">{document.author}</span>
            {document.date && (
              <>
                <span className="hidden sm:inline" aria-hidden="true">
                  ·
                </span>
                <span className="hidden shrink-0 tabular-nums sm:inline">
                  {document.date}
                </span>
              </>
            )}
          </div>
          {document.chunkText && (
            <p className="mt-1 line-clamp-2 text-xs text-ink-2">
              {document.chunkText}
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <div className="hidden sm:block">
          <Badge variant={visual.variant}>{visual.label}</Badge>
        </div>

        <span
          aria-label={`${formattedDownloads} lượt tải`}
          className="inline-flex min-w-12 items-center justify-end gap-1 text-xs tabular-nums text-ink-2"
        >
          <Icons.Download size={13} className="text-ink-3" />
          {formattedDownloads}
        </span>

        <Icons.ArrowUpRight
          size={16}
          className="hidden text-ink-3 transition-colors group-hover:text-accent-strong sm:block"
        />
      </div>
    </button>
  );
};
