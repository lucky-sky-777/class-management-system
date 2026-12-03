import React from "react";
import { Download } from "lucide-react";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";
import type { SearchDocument } from "@features/homePageNew/types";

export interface DocumentCardProps {
  document: SearchDocument;
  onClick?: (id: string | number) => void;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({
  document,
  onClick,
}) => {
  const ext = document.fileExtension?.toLowerCase() || "";
  const hasExtensionInTitle =
    ext && document.title.toLowerCase().endsWith(`.${ext}`);

  const displayTitle = hasExtensionInTitle
    ? document.title
    : `${document.title}${ext ? `.${ext}` : ""}`;

  return (
    <button
      type="button"
      onClick={() => onClick && onClick(document.id)}
      className="w-full text-left bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] p-4 sm:p-5 flex items-start gap-4 hover:shadow-[var(--shadow-sm)] hover:border-[var(--rule-md)] hover-lift transition-[background-color,border-color,box-shadow,transform] duration-150 active:scale-[0.99]"
    >
      <div className="shrink-0">
        <DocumentIcon
          extension={document.fileExtension}
          size={24}
          className="p-2.5"
        />
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-sans font-semibold text-sm sm:text-[15px] text-[var(--ink-1)] leading-snug mb-1 line-clamp-2 break-words">
          {displayTitle}
        </h3>
        {document.category && (
          <p className="text-xs text-[var(--ink-3)] mb-2 truncate">
            {document.category}
          </p>
        )}

        <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] mb-2 flex-wrap">
          <span className="truncate max-w-[180px]">
            Đăng bởi: {document.author}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{document.date}</span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-[var(--ink-2)] font-medium tabular-nums">
          <Download size={13} aria-hidden="true" />
          <span>{document.downloads} lượt tải</span>
        </div>
      </div>
    </button>
  );
};
