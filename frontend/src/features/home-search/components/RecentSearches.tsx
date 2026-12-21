import React from "react";
import { Download, ArrowUpRight, Folder, Calendar, User } from "lucide-react";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";
import { Badge } from "@shared/components/ui/Badge";
import type { SearchDocument } from "@features/home-search/types";

export interface DocumentCardProps {
  document: SearchDocument;
  layout?: "list" | "grid";
  onClick?: (id: string | number) => void;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({
  document,
  layout = "list",
  onClick,
}) => {
  const ext = document.fileExtension?.toLowerCase() || "";
  const hasExtensionInTitle =
    ext && document.title.toLowerCase().endsWith(`.${ext}`);
  const displayTitle = hasExtensionInTitle
    ? document.title
    : `${document.title}${ext ? `.${ext}` : ""}`;

  if (layout === "list") {
    return (
      <button
        type="button"
        onClick={() => onClick?.(document.id)}
        className="group w-full text-left bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-2)]/70 border border-[var(--rule)] hover:border-[var(--rule-md)] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors cursor-pointer"
      >
        <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
          <div className="p-2.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--rule)] shrink-0">
            <DocumentIcon extension={document.fileExtension} size={20} />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2 min-w-0">
              <h4 className="font-medium text-[14px] text-[var(--ink-1)] group-hover:text-[var(--primary-text)] truncate transition-colors">
                {displayTitle}
              </h4>
              {ext ? (
                <Badge tone="neutral" className="uppercase font-mono shrink-0">
                  {ext}
                </Badge>
              ) : null}
            </div>

            <div className="flex items-center gap-3 text-xs text-[var(--ink-3)] flex-wrap tabular-nums">
              {document.category ? (
                <span className="inline-flex items-center gap-1 text-[var(--ink-2)] truncate max-w-[200px]">
                  <Folder size={12} className="shrink-0" aria-hidden="true" />
                  <span className="truncate">{document.category}</span>
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1">
                <User size={12} aria-hidden="true" />
                {document.author}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar size={12} aria-hidden="true" />
                {document.date}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 pl-12 sm:pl-0 shrink-0 tabular-nums">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-2)]">
            <Download size={13} className="text-[var(--ink-3)]" aria-hidden="true" />
            {document.downloads}
          </span>
          <ArrowUpRight
            size={16}
            className="text-[var(--ink-3)] group-hover:text-[var(--primary-text)] transition-colors"
            aria-hidden="true"
          />
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onClick?.(document.id)}
      className="group w-full text-left bg-[var(--bg-surface)] border border-[var(--rule)] hover:border-[var(--rule-md)] rounded-2xl p-4 flex flex-col justify-between transition-colors cursor-pointer"
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="p-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--rule)]">
            <DocumentIcon extension={document.fileExtension} size={20} />
          </div>
          {ext ? (
            <Badge tone="neutral" className="uppercase font-mono">
              {ext}
            </Badge>
          ) : null}
        </div>

        <h4 className="font-medium text-[14px] text-[var(--ink-1)] group-hover:text-[var(--primary-text)] leading-snug line-clamp-2 transition-colors">
          {displayTitle}
        </h4>

        {document.category ? (
          <p className="text-xs text-[var(--ink-3)] mt-1 truncate">
            {document.category}
          </p>
        ) : null}
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--rule)] flex items-center justify-between text-xs text-[var(--ink-3)] tabular-nums">
        <span className="text-[var(--ink-2)] truncate max-w-[140px]">
          {document.author}
        </span>
        <span className="inline-flex items-center gap-1 font-medium text-[var(--ink-2)]">
          <Download size={12} className="text-[var(--ink-3)]" aria-hidden="true" />
          {document.downloads}
        </span>
      </div>
    </button>
  );
};
