import React from "react";
import { Badge, Icons, type Tone } from "@/components/lg";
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
      <article className="group relative flex min-h-40 flex-col justify-between rounded-ui-card border border-hairline bg-surface p-4 transition-colors duration-fast hover:border-hairline-strong">
        <div className="min-w-0 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <Badge tone={visual.tone} dot={false}>
              {visual.label}
            </Badge>
            <Icons.ArrowUpRight
              size={15}
              className="shrink-0 text-ink-3 transition-colors duration-fast group-hover:text-ink"
            />
          </div>

          <h3 className="line-clamp-2 break-words text-ui-headline text-ink">
            <button
              type="button"
              onClick={() => onClick?.(document.id)}
              className="w-full text-left after:absolute after:inset-0 after:rounded-ui-card after:content-[''] group-hover:text-accent-strong"
            >
              {document.title}
            </button>
          </h3>

          {document.chunkText && (
            <p className="line-clamp-2 text-ui-caption text-ink-2">
              {document.chunkText}
            </p>
          )}
        </div>

        <div className="min-w-0 space-y-2 pt-3">
          {document.category && (
            <div className="flex min-w-0 items-center gap-1.5 text-ui-caption text-ink-2">
              <Icons.Folder size={13} className="shrink-0 text-ink-3" />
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
              <Icons.Download size={13} className="text-ink-3" />
              {formattedDownloads}
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <tr
      onClick={() => onClick?.(document.id)}
      className="group cursor-pointer transition-colors duration-fast hover:bg-surface-2"
    >
      <td className="max-w-md py-3 whitespace-normal">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClick?.(document.id);
          }}
          className="text-left"
        >
          <span className="block break-words text-ui-headline text-ink group-hover:text-accent-strong">
            {document.title}
          </span>
          {document.chunkText && (
            <span className="mt-0.5 line-clamp-1 block text-ui-caption text-ink-2">
              {document.chunkText}
            </span>
          )}
        </button>
      </td>
      <td className="hidden md:table-cell">
        <span className="block max-w-44 truncate text-ui-callout text-ink-2">
          {document.category || "—"}
        </span>
      </td>
      <td className="hidden sm:table-cell">
        <div className="flex min-w-0 items-center gap-2">
          <Avatar name={document.author || "U"} size="xs" />
          <span className="max-w-36 truncate text-ui-callout text-ink-2">
            {document.author}
          </span>
        </div>
      </td>
      <td className="hidden lg:table-cell">
        <Badge tone={visual.tone} dot={false}>
          {visual.label}
        </Badge>
      </td>
      <td className="hidden tabular-nums text-ui-callout text-ink-2 xl:table-cell">
        {document.date || "—"}
      </td>
      <td data-align="end" className="tabular-nums text-ui-callout text-ink-2">
        {formattedDownloads}
      </td>
    </tr>
  );
};
