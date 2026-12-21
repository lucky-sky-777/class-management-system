import React from "react";
import * as Icons from "@/components/lg/icons";
import { DocumentIcon } from "@shared/components/icons/DocumentIcon";
import { Avatar, Badge, type BadgeVariant } from "@shared/components/ui";
import type { SearchDocument } from "@features/home-search/types";

export interface DocumentCardProps {
  document: SearchDocument;
  variant?: "binder" | "featured" | "row";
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
  variant = "featured",
  onClick,
}) => {
  const ext = document.fileExtension?.toLowerCase() || "";
  const visual = getFileVisual(ext);
  const downloads = Number(document.downloads) || 0;
  const formattedDownloads = new Intl.NumberFormat("vi-VN").format(downloads);

  if (variant === "binder" || variant === "featured") {
    return (
      <article className="group relative flex flex-col justify-between rounded-[10px] border border-hairline bg-surface p-4 shadow-elev-1 transition-colors duration-fast hover:border-hairline-strong hover:shadow-elev-2">
        <div className="min-w-0 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="grid size-8 shrink-0 place-items-center rounded-md bg-surface-2">
                <DocumentIcon extension={ext} size={18} />
              </div>
              <Badge variant={visual.variant}>{visual.label}</Badge>
            </div>
            <Icons.ArrowUpRight
              size={15}
              className="shrink-0 text-ink-4 transition-colors duration-fast group-hover:text-ink-2"
            />
          </div>

          <h3 className="line-clamp-2 break-words text-sm font-semibold leading-snug text-ink">
            <button
              type="button"
              onClick={() => onClick?.(document.id)}
              className="w-full cursor-pointer text-left after:absolute after:inset-0 after:rounded-[10px] after:content-[''] group-hover:text-accent-strong"
            >
              {document.title}
            </button>
          </h3>
        </div>

        <div className="mt-4 space-y-2 border-t border-hairline pt-3">
          {document.category && (
            <div className="flex min-w-0 items-center gap-1.5 text-xs text-ink-3">
              <Icons.Folder size={13} className="shrink-0" />
              <span className="truncate">{document.category}</span>
            </div>
          )}

          <div className="flex min-w-0 items-center justify-between gap-2 text-xs text-ink-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <Avatar name={document.author || "U"} size="xs" />
              <span className="truncate">{document.author}</span>
            </div>

            <span
              aria-label={`${formattedDownloads} lượt tải`}
              className="inline-flex shrink-0 items-center gap-1 tabular-nums text-ink-3"
            >
              <Icons.Download size={13} />
              {formattedDownloads}
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onClick?.(document.id)}
      className="group grid w-full cursor-pointer grid-cols-1 items-center gap-2 px-4 py-3 text-left transition-colors duration-fast hover:bg-surface-2/60 focus-visible:bg-surface-2/60 focus-visible:outline-none md:grid-cols-12 md:gap-4"
    >
      <div className="flex min-w-0 items-start gap-3 md:col-span-6 md:items-center">
        <div className="grid size-8 shrink-0 place-items-center rounded-md bg-surface-2">
          <DocumentIcon extension={ext} size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-medium text-ink group-hover:text-accent-strong">
              {document.title}
            </p>
            <Badge variant={visual.variant} className="hidden sm:inline-flex md:hidden">
              {visual.label}
            </Badge>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-3 md:hidden">
            {document.category && <span className="truncate">{document.category}</span>}
            {document.category && document.author && <span aria-hidden="true">·</span>}
            <span className="truncate">{document.author}</span>
            {document.date && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{document.date}</span>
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

      <div className="hidden min-w-0 md:col-span-2 md:block">
        <div className="flex items-center gap-1.5">
          <Badge variant={visual.variant}>{visual.label}</Badge>
          {document.category && (
            <span className="truncate text-xs text-ink-2" title={document.category}>
              {document.category}
            </span>
          )}
        </div>
      </div>

      <div className="hidden min-w-0 md:col-span-2 md:block">
        <span className="block truncate text-xs text-ink-2" title={document.author}>
          {document.author}
        </span>
        {document.date && (
          <span className="block text-[11px] tabular-nums text-ink-3">
            {document.date}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between md:col-span-2 md:justify-end md:gap-2">
        <span className="md:hidden">
          <Badge variant={visual.variant}>{visual.label}</Badge>
        </span>
        <span
          aria-label={`${formattedDownloads} lượt tải`}
          className="inline-flex items-center gap-1 text-xs tabular-nums text-ink-2"
        >
          <Icons.Download size={13} className="text-ink-3" />
          {formattedDownloads}
        </span>
        <Icons.ArrowUpRight
          size={14}
          className="hidden text-ink-4 transition-colors duration-fast group-hover:text-ink-2 md:block"
        />
      </div>
    </button>
  );
};
