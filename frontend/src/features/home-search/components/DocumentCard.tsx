import React from "react";
import { Download, ArrowUpRight, FileText, Folder } from "lucide-react";
import { Avatar } from "@shared/components/ui";
import type { SearchDocument } from "@features/home-search/types";

export interface DocumentCardProps {
  document: SearchDocument;
  variant?: "binder" | "row";
  onClick?: (id: string | number) => void;
}

function getFileVisual(ext: string) {
  switch (ext) {
    case "pdf":
      return {
        badge:
          "bg-[var(--red-fill)] text-[var(--red-text)] border-[var(--red-border)]",
        label: "PDF",
      };
    case "doc":
    case "docx":
      return {
        badge:
          "bg-[var(--primary-fill)] text-[var(--primary-text)] border-[var(--primary-border)]",
        label: "WORD",
      };
    case "ppt":
    case "pptx":
      return {
        badge:
          "bg-[var(--amber-fill)] text-[var(--amber-text)] border-[var(--amber-border)]",
        label: "SLIDE",
      };
    case "xls":
    case "xlsx":
      return {
        badge:
          "bg-[var(--green-fill)] text-[var(--green-text)] border-[var(--green-border)]",
        label: "EXCEL",
      };
    default:
      return {
        badge:
          "bg-[var(--violet-fill)] text-[var(--violet-text)] border-[var(--violet-border)]",
        label: ext ? ext.toUpperCase() : "TỆP",
      };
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
      <button
        type="button"
        onClick={() => onClick?.(document.id)}
        className="group hover-lift w-full text-left bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] p-5 flex flex-col justify-between min-h-[196px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] active:scale-[0.985]"
      >
        <div className="space-y-3.5 w-full min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-[var(--r-sm)] border text-[11px] font-semibold tracking-wide whitespace-nowrap shrink-0 ${visual.badge}`}
            >
              {visual.label}
            </span>

            <span
              aria-hidden="true"
              className="w-7 h-7 rounded-full bg-[var(--bg-surface-2)] text-[var(--ink-3)] group-hover:bg-[var(--primary-solid)] group-hover:text-white flex items-center justify-center transition-[background-color,color] duration-150 shrink-0"
            >
              <ArrowUpRight size={14} />
            </span>
          </div>

          <h3 className="font-semibold text-[15px] text-[var(--ink-1)] group-hover:text-[var(--primary)] leading-snug line-clamp-3 transition-[color] duration-140 break-words">
            {document.title}
          </h3>
        </div>

        <div className="pt-4 w-full space-y-2.5 min-w-0">
          {document.category && (
            <div className="flex items-center gap-1.5 text-xs text-[var(--ink-3)] min-w-0">
              <Folder size={13} className="shrink-0 opacity-75" aria-hidden="true" />
              <span className="truncate">{document.category}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 text-xs min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <Avatar name={document.author || "U"} size="xs" />
              <span className="text-[var(--ink-2)] font-medium truncate">
                {document.author}
              </span>
            </div>

            <span
              aria-label={`${formattedDownloads} lượt tải`}
              className="inline-flex items-center gap-1 text-[var(--ink-3)] font-medium tabular-nums shrink-0"
            >
              <Download size={12} aria-hidden="true" />
              {formattedDownloads}
            </span>
          </div>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onClick?.(document.id)}
      className="group w-full text-left px-4 py-3.5 hover:bg-[var(--bg-surface-2)]/65 flex items-center justify-between gap-3 sm:gap-4 transition-[background-color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-inset"
    >
      <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
        <div
          aria-hidden="true"
          className={`w-10 h-10 rounded-[var(--r-md)] border flex items-center justify-center shrink-0 ${visual.badge}`}
        >
          <FileText size={18} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="font-semibold text-sm sm:text-[15px] text-[var(--ink-1)] group-hover:text-[var(--primary)] truncate transition-[color] duration-140">
            {document.title}
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--ink-3)] mt-0.5 min-w-0">
            {document.category && (
              <>
                <span className="truncate max-w-[180px] text-[var(--ink-2)]">
                  {document.category}
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="truncate">{document.author}</span>
            {document.date && (
              <>
                <span className="hidden sm:inline" aria-hidden="true">
                  ·
                </span>
                <span className="hidden sm:inline shrink-0 tabular-nums">
                  {document.date}
                </span>
              </>
            )}
          </div>

          {document.chunkText && (
            <p className="text-xs text-[var(--ink-3)] mt-1.5 line-clamp-2 leading-relaxed">
              {document.chunkText}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span
          className={`hidden sm:inline-flex px-2 py-0.5 rounded-[var(--r-sm)] border text-[11px] font-semibold tracking-wide ${visual.badge}`}
        >
          {visual.label}
        </span>

        <span
          aria-label={`${formattedDownloads} lượt tải`}
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-2)] tabular-nums min-w-[3.25rem] justify-end"
        >
          <Download size={13} className="text-[var(--ink-3)]" aria-hidden="true" />
          {formattedDownloads}
        </span>

        <ArrowUpRight
          size={16}
          aria-hidden="true"
          className="hidden sm:block text-[var(--ink-3)] opacity-40 group-hover:opacity-100 group-hover:text-[var(--primary)] transition-[opacity,color] duration-140"
        />
      </div>
    </button>
  );
};
