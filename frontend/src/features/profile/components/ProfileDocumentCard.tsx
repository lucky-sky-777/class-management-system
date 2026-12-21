import React from "react";
import { Download, Eye, Bookmark, FileText } from "lucide-react";
import type { ProfileDocument } from "../types";
import { formatDate, formatNumber, getExtLabel } from "@shared/utils/format";

export const ProfileDocumentCard: React.FC<{
  doc: ProfileDocument;
  onClick?: () => void;
}> = ({ doc, onClick }) => (
  <button
    type="button"
    onClick={onClick}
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
        <h3 className="text-[14px] font-medium text-[var(--ink-1)] group-hover:text-[var(--accent-text)] truncate transition-colors">
          {doc.name}
        </h3>
        <div className="flex items-center gap-2 text-[12px] text-[var(--ink-3)] mt-0.5 truncate">
          {doc.description ? (
            <span className="truncate">{doc.description}</span>
          ) : (
            <span className="tabular-nums">{formatDate(doc.createdAt)}</span>
          )}
        </div>
      </div>
    </div>

    <div className="flex items-center gap-3.5 shrink-0 text-[12px] text-[var(--ink-2)] tabular-nums">
      <span className="hidden sm:inline-flex items-center h-5 px-2 rounded-[6px] bg-[var(--bg-surface-2)] border border-[var(--rule)] font-mono text-[11px] font-medium text-[var(--ink-2)]">
        {getExtLabel(doc.extension)}
      </span>
      <span className="hidden md:inline-flex items-center gap-1" title="Lượt xem">
        <Eye size={13} className="text-[var(--ink-3)]" aria-hidden="true" />
        {formatNumber(doc.views)}
      </span>
      <span className="inline-flex items-center gap-1" title="Lượt tải">
        <Download size={13} className="text-[var(--ink-3)]" aria-hidden="true" />
        {formatNumber(doc.downloads)}
      </span>
      <span className="hidden sm:inline-flex items-center gap-1" title="Lượt lưu">
        <Bookmark size={13} className="text-[var(--ink-3)]" aria-hidden="true" />
        {formatNumber(doc.likes)}
      </span>
    </div>
  </button>
);
