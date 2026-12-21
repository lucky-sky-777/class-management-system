import React from "react";
import { Download, ArrowUpRight, FileText } from "lucide-react";
import type { SearchDocument } from "@features/home-search/types";
import { formatDate, formatNumber, getExtLabel } from "@shared/utils/format";

export interface DocumentCardProps {
  document: SearchDocument;
  variant?: "binder" | "row";
  onClick?: (id: string | number) => void;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({
  document,
  variant = "binder",
  onClick,
}) => {
  const extLabel = getExtLabel(document.fileExtension);
  const formattedDate = formatDate(document.date);
  const downloadsCount = Number(document.downloads) || 0;

  if (variant === "binder") {
    return (
      <button
        type="button"
        onClick={() => onClick?.(document.id)}
        className="group text-left surface-card p-4 sm:p-5 flex flex-col justify-between min-h-[184px] transition-[border-color,box-shadow,transform] duration-150 ease-out hover:border-[var(--rule-lg)] hover:shadow-[var(--shadow-sm)] active:scale-[0.99] w-full"
      >
        <div className="space-y-3 w-full">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center h-5 px-2 rounded-[6px] bg-[var(--bg-surface-2)] border border-[var(--rule)] font-mono text-[11px] font-medium text-[var(--ink-2)]">
              {extLabel}
            </span>
            <ArrowUpRight
              size={15}
              strokeWidth={1.75}
              className="text-[var(--ink-4)] group-hover:text-[var(--ink-1)] transition-colors shrink-0"
              aria-hidden="true"
            />
          </div>

          <h3 className="text-[14.5px] font-semibold text-[var(--ink-1)] group-hover:text-[var(--accent-text)] leading-[1.35] line-clamp-3 transition-colors">
            {document.title}
          </h3>
        </div>

        <div className="pt-4 mt-4 border-t border-[var(--rule)] w-full flex items-center justify-between gap-2 text-[12px] text-[var(--ink-3)]">
          <span className="truncate text-[var(--ink-2)]">{document.author}</span>
          <span className="inline-flex items-center gap-1 tabular-nums shrink-0">
            <Download size={12} strokeWidth={1.75} aria-hidden="true" />
            {formatNumber(downloadsCount)}
          </span>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onClick?.(document.id)}
      className="group w-full text-left px-4 py-3.5 flex items-center justify-between gap-4 hover:bg-[var(--bg-surface-2)]/70 transition-colors"
    >
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        <span
          aria-hidden="true"
          className="w-9 h-9 rounded-[9px] bg-[var(--bg-surface-2)] border border-[var(--rule)] text-[var(--ink-2)] flex items-center justify-center shrink-0"
        >
          <FileText size={16} strokeWidth={1.7} />
        </span>

        <div className="min-w-0 flex-1">
          <h4 className="text-[14px] font-medium text-[var(--ink-1)] group-hover:text-[var(--accent-text)] truncate transition-colors">
            {document.title}
          </h4>
          <div className="flex items-center gap-2 text-[12px] text-[var(--ink-3)] mt-0.5 truncate">
            <span className="truncate text-[var(--ink-2)]">{document.author}</span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0 tabular-nums">{formattedDate}</span>
          </div>
          {document.chunkText ? (
            <p className="text-[12.5px] text-[var(--ink-2)] mt-1.5 line-clamp-2 leading-relaxed">
              {document.chunkText}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <span className="hidden sm:inline-flex items-center h-5 px-2 rounded-[6px] bg-[var(--bg-surface-2)] border border-[var(--rule)] font-mono text-[11px] font-medium text-[var(--ink-2)]">
          {extLabel}
        </span>
        <span className="inline-flex items-center gap-1 text-[12.5px] text-[var(--ink-2)] tabular-nums w-14 justify-end">
          <Download size={13} className="text-[var(--ink-3)]" aria-hidden="true" />
          {formatNumber(downloadsCount)}
        </span>
      </div>
    </button>
  );
};
