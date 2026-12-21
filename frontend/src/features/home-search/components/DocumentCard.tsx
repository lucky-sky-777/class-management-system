import React from "react";
import { Download, ArrowUpRight, FileText } from "lucide-react";
import type { SearchDocument } from "@features/home-search/types";
import { Badge } from "@shared/components/ui/Badge";

export interface DocumentCardProps {
  document: SearchDocument;
  variant?: "binder" | "row";
  onClick?: (id: string | number) => void;
}

const getFormatLabel = (ext: string): string => {
  switch (ext) {
    case "pdf":
      return "PDF";
    case "doc":
    case "docx":
      return "Word";
    case "ppt":
    case "pptx":
      return "Slide";
    case "xls":
    case "xlsx":
      return "Excel";
    default:
      return ext ? ext.toUpperCase() : "Tệp";
  }
};

export const DocumentCard: React.FC<DocumentCardProps> = ({
  document,
  variant = "binder",
  onClick,
}) => {
  const ext = document.fileExtension?.toLowerCase() || "";
  const formatLabel = getFormatLabel(ext);
  const downloads = Number(document.downloads) || 0;

  if (variant === "binder") {
    return (
      <button
        type="button"
        onClick={() => onClick?.(document.id)}
        className="group text-left w-full bg-[var(--bg-surface)] border border-[var(--rule)] rounded-2xl p-5 flex flex-col justify-between min-h-[184px] ui-card-hover active:scale-[0.99] transition-[border-color,box-shadow,transform] duration-150"
      >
        <div className="space-y-3 w-full">
          <div className="flex items-center justify-between gap-2">
            <Badge tone="neutral">{formatLabel}</Badge>
            <ArrowUpRight
              size={16}
              className="text-[var(--ink-4)] group-hover:text-[var(--ink-1)] transition-colors shrink-0"
              aria-hidden="true"
            />
          </div>

          <h3 className="text-[15px] font-semibold text-[var(--ink-1)] leading-snug line-clamp-3 group-hover:text-[var(--primary-text)] transition-colors">
            {document.title}
          </h3>
        </div>

        <div className="pt-5 flex items-center justify-between gap-2 w-full text-[12px] text-[var(--ink-3)]">
          <span className="truncate min-w-0">{document.author}</span>
          <span className="inline-flex items-center gap-1 tabular-nums shrink-0">
            <Download size={12} aria-hidden="true" />
            {new Intl.NumberFormat("vi-VN").format(downloads)}
          </span>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onClick?.(document.id)}
      className="group w-full text-left py-3 px-3.5 hover:bg-[var(--bg-surface)] flex items-center justify-between gap-4 transition-colors duration-150"
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <span
          className="w-9 h-9 rounded-[10px] bg-[var(--bg-surface-2)] text-[var(--ink-2)] flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <FileText size={16} strokeWidth={1.65} />
        </span>

        <div className="min-w-0 flex-1">
          <h4 className="text-[14px] font-medium text-[var(--ink-1)] group-hover:text-[var(--primary-text)] truncate transition-colors">
            {document.title}
          </h4>
          <div className="flex items-center gap-1.5 text-[12px] text-[var(--ink-3)] mt-0.5 truncate">
            <span className="truncate">{document.author}</span>
            {document.date ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="hidden sm:inline shrink-0">{document.date}</span>
              </>
            ) : null}
          </div>
          {document.chunkText ? (
            <p className="text-[12px] text-[var(--ink-2)] mt-1 line-clamp-2 leading-5">
              {document.chunkText}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <Badge tone="neutral" className="hidden sm:inline-flex">
          {formatLabel}
        </Badge>
        <span className="inline-flex items-center gap-1 text-[12px] text-[var(--ink-2)] tabular-nums w-12 justify-end">
          <Download size={13} className="text-[var(--ink-3)]" aria-hidden="true" />
          {new Intl.NumberFormat("vi-VN").format(downloads)}
        </span>
      </div>
    </button>
  );
};
