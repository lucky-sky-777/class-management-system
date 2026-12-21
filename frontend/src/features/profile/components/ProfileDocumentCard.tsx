import React from "react";
import { Download, Eye, Bookmark } from "lucide-react";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";
import { Badge } from "@shared/components/ui/Badge";
import type { ProfileDocument } from "../types";

export const ProfileDocumentCard: React.FC<{
  doc: ProfileDocument;
  onClick?: () => void;
}> = ({ doc, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full text-left bg-[var(--bg-surface)] rounded-2xl border border-[var(--rule)] hover:border-[var(--rule-md)] overflow-hidden flex flex-col cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[var(--primary-text)] focus-visible:outline-offset-2"
    >
      <div className="h-24 w-full bg-[var(--bg-surface-2)]/70 relative flex items-center justify-center p-4 border-b border-[var(--rule)]">
        <div className="w-11 h-11 rounded-xl bg-[var(--bg-surface)] border border-[var(--rule)] flex items-center justify-center">
          <DocumentIcon extension={doc.extension} size={24} />
        </div>

        <Badge
          tone="neutral"
          className="absolute top-2.5 right-2.5 font-mono uppercase"
        >
          {doc.extension}
        </Badge>
      </div>

      <div className="p-4 flex flex-col justify-between flex-1 gap-3 w-full">
        <div className="min-w-0">
          <h4
            className="text-[14px] font-semibold text-[var(--ink-1)] group-hover:text-[var(--primary-text)] transition-colors line-clamp-1"
            title={doc.name}
          >
            {doc.name}
          </h4>
          <p className="text-xs text-[var(--ink-3)] mt-1 line-clamp-2 leading-5">
            {doc.description || "Chưa có mô tả"}
          </p>
        </div>

        <div className="pt-2.5 border-t border-[var(--rule)] flex items-center justify-between gap-2 text-xs text-[var(--ink-3)] tabular-nums">
          <span className="inline-flex items-center gap-1" title="Lượt xem">
            <Eye size={13} aria-hidden="true" />
            {doc.views}
          </span>
          <span className="inline-flex items-center gap-1" title="Lượt tải">
            <Download size={13} aria-hidden="true" />
            {doc.downloads}
          </span>
          <span className="inline-flex items-center gap-1" title="Lượt lưu">
            <Bookmark size={13} aria-hidden="true" />
            {doc.likes}
          </span>
        </div>
      </div>
    </button>
  );
};
