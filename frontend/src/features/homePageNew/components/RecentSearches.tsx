// src/features/homePageNew/components/DocumentCard.tsx
import React from "react";
import { Download, ArrowUpRight, Folder, Calendar, User } from "lucide-react";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";
import type { SearchDocument } from "@features/homePageNew/types";

export interface DocumentCardProps {
  document: SearchDocument;
  layout?: "list" | "grid";
  onClick?: (id: string | number) => void;
}

const getExtBadgeColor = (ext: string) => {
  switch (ext) {
    case "pdf":
      return "text-rose-600 bg-rose-500/10 dark:text-rose-400";
    case "doc":
    case "docx":
      return "text-blue-600 bg-blue-500/10 dark:text-blue-400";
    case "ppt":
    case "pptx":
      return "text-amber-600 bg-amber-500/10 dark:text-amber-400";
    case "xls":
    case "xlsx":
      return "text-emerald-600 bg-emerald-500/10 dark:text-emerald-400";
    default:
      return "text-[var(--primary)] bg-[var(--primary-fill)]";
  }
};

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

  // CHẾ ĐỘ DANH SÁCH NGANG (LIST VIEW - Độc đáo, gọn gàng, lướt cực nhanh)
  if (layout === "list") {
    return (
      <div
        onClick={() => onClick && onClick(document.id)}
        className="group bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-2)]/80 border border-[var(--rule)] hover:border-[var(--primary)]/40 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-200 cursor-pointer"
      >
        {/* Trái: Icon + Tên + Chuyên mục */}
        <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
          <div className="p-2.5 rounded-xl bg-[var(--bg-surface-2)] group-hover:bg-[var(--bg-surface)] border border-[var(--rule)] shrink-0 transition-colors">
            <DocumentIcon extension={document.fileExtension} size={22} />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-[15px] text-[var(--ink-1)] group-hover:text-[var(--primary)] truncate transition-colors">
                {displayTitle}
              </h4>
              {ext && (
                <span
                  className={`font-mono text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded shrink-0 ${getExtBadgeColor(
                    ext,
                  )}`}
                >
                  {ext}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-[var(--ink-3)] flex-wrap">
              {document.category && (
                <span className="inline-flex items-center gap-1 text-[var(--ink-2)] font-medium truncate max-w-[200px]">
                  <Folder size={12} className="text-[var(--primary)] shrink-0" />
                  <span className="truncate">{document.category}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <User size={12} />
                {document.author}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar size={12} />
                {document.date}
              </span>
            </div>
          </div>
        </div>

        {/* Phải: Lượt tải + Nút mở */}
        <div className="flex items-center justify-between sm:justify-end gap-3 pl-12 sm:pl-0 shrink-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-surface-2)] text-xs font-semibold text-[var(--ink-2)]">
            <Download size={13} className="text-[var(--primary)]" />
            <span>{document.downloads}</span>
          </div>

          <div className="w-8 h-8 rounded-xl bg-[var(--bg-surface-2)] group-hover:bg-[var(--primary)] text-[var(--ink-3)] group-hover:text-white flex items-center justify-center transition-colors">
            <ArrowUpRight size={16} />
          </div>
        </div>
      </div>
    );
  }

  // CHẾ ĐỘ LƯỚI (GRID VIEW)
  return (
    <div
      onClick={() => onClick && onClick(document.id)}
      className="group bg-[var(--bg-surface)] border border-[var(--rule)] hover:border-[var(--primary)]/40 rounded-2xl p-5 flex flex-col justify-between hover:shadow-[0_12px_28px_-10px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-3.5">
          <div className="p-2.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--rule)]">
            <DocumentIcon extension={document.fileExtension} size={22} />
          </div>
          {ext && (
            <span
              className={`font-mono text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${getExtBadgeColor(
                ext,
              )}`}
            >
              {ext}
            </span>
          )}
        </div>

        <h4 className="font-bold text-[15px] text-[var(--ink-1)] group-hover:text-[var(--primary)] leading-snug line-clamp-2 transition-colors">
          {displayTitle}
        </h4>

        {document.category && (
          <p className="text-xs text-[var(--ink-3)] mt-1.5 truncate">
            {document.category}
          </p>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--rule)]/70 flex items-center justify-between text-xs text-[var(--ink-3)]">
        <span className="font-medium text-[var(--ink-2)] truncate max-w-[120px]">
          {document.author}
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-[var(--ink-2)]">
          <Download size={12} className="text-[var(--primary)]" />
          {document.downloads}
        </span>
      </div>
    </div>
  );
};