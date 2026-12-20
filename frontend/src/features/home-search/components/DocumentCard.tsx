import React from "react";
import { Badge, Icons, UICard, type Tone } from "@/components/lg";
import { Avatar } from "@shared/components/ui";
import type { SearchDocument } from "@features/home-search/types";

export interface DocumentCardProps {
  document: SearchDocument;
  variant?: "binder" | "row";
  onClick?: (id: string | number) => void;
}

function getFileVisual(ext: string): { tone: Tone; label: string } {
  switch (ext) {
    case "pdf":
      return { tone: "danger", label: "PDF" };
    case "doc":
    case "docx":
      return { tone: "info", label: "Word" };
    case "ppt":
    case "pptx":
      return { tone: "warning", label: "Slide" };
    case "xls":
    case "xlsx":
      return { tone: "success", label: "Excel" };
    default:
      return { tone: "neutral", label: ext ? ext.toUpperCase() : "Tệp" };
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
      <UICard
        as="article"
        className="group relative flex min-h-48 flex-col justify-between transition-shadow duration-fast hover:shadow-elev-2"
      >
        <div className="w-full min-w-0 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <Badge tone={visual.tone} dot={false}>
              {visual.label}
            </Badge>
            <Icons.ArrowUpRight
              size={16}
              className="shrink-0 text-ink-3 transition-colors duration-fast group-hover:text-ink"
            />
          </div>

          <h3 className="line-clamp-3 break-words text-ui-title-3 text-ink">
            <button
              type="button"
              onClick={() => onClick?.(document.id)}
              className="w-full text-left after:absolute after:inset-0 after:rounded-ui-card after:content-[''] group-hover:text-accent-strong"
            >
              {document.title}
            </button>
          </h3>
        </div>

        <div className="w-full min-w-0 space-y-2.5 pt-4">
          {document.category && (
            <div className="flex min-w-0 items-center gap-1.5 text-ui-caption text-ink-2">
              <Icons.Folder size={14} className="shrink-0 text-ink-2" />
              <span className="truncate">{document.category}</span>
            </div>
          )}

          <div className="flex min-w-0 items-center justify-between gap-2 border-t border-hairline pt-2.5 text-ui-caption">
            <div className="flex min-w-0 items-center gap-2">
              <Avatar name={document.author || "U"} size="xs" />
              <span className="truncate text-ink-2">{document.author}</span>
            </div>

            <span
              aria-label={`${formattedDownloads} lượt tải`}
              className="inline-flex shrink-0 items-center gap-1 tabular-nums text-ink-2"
            >
              <Icons.Download size={14} className="text-ink-2" />
              {formattedDownloads}
            </span>
          </div>
        </div>
      </UICard>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onClick?.(document.id)}
      className="group flex w-full items-center justify-between gap-3 px-card-ui py-3 text-left transition-colors duration-fast hover:bg-ink/[0.025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-strong"
    >
      <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
        <div className="grid size-9 shrink-0 place-items-center rounded-ui-control bg-surface-2 text-ink-2">
          <Icons.Document size={18} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-ui-headline text-ink group-hover:text-accent-strong">
            {document.title}
          </p>
          <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-ui-caption text-ink-2">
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
            <p className="mt-1 line-clamp-2 text-ui-caption text-ink-2">
              {document.chunkText}
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <div className="hidden sm:block">
          <Badge tone={visual.tone} dot={false}>
            {visual.label}
          </Badge>
        </div>

        <span
          aria-label={`${formattedDownloads} lượt tải`}
          className="inline-flex min-w-12 items-center justify-end gap-1 text-ui-caption tabular-nums text-ink-2"
        >
          <Icons.Download size={14} className="text-ink-2" />
          {formattedDownloads}
        </span>

        <Icons.ArrowUpRight
          size={16}
          className="hidden text-ink-3 transition-colors duration-fast group-hover:text-ink sm:block"
        />
      </div>
    </button>
  );
};
