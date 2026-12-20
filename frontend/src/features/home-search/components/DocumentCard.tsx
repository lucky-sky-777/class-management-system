// src/features/homePageNew/components/DocumentCard.tsx
import React from "react";
import { Download, ArrowUpRight, FileText, Folder } from "lucide-react";
import type { SearchDocument } from "@features/home-search/types";

export interface DocumentCardProps {
  document: SearchDocument;
  variant?: "binder" | "row";
  onClick?: (id: string | number) => void;
}

const getFileVisual = (ext: string) => {
  switch (ext) {
    case "pdf":
      return {
        badgeBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
        glow: "group-hover:shadow-[0_12px_30px_-10px_rgba(244,63,94,0.18)]",
        dot: "bg-rose-500",
        label: "PDF",
      };
    case "doc":
    case "docx":
      return {
        badgeBg: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
        glow: "group-hover:shadow-[0_12px_30px_-10px_rgba(59,130,246,0.18)]",
        dot: "bg-blue-500",
        label: "WORD",
      };
    case "ppt":
    case "pptx":
      return {
        badgeBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
        glow: "group-hover:shadow-[0_12px_30px_-10px_rgba(245,158,11,0.18)]",
        dot: "bg-amber-500",
        label: "SLIDE",
      };
    case "xls":
    case "xlsx":
      return {
        badgeBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        glow: "group-hover:shadow-[0_12px_30px_-10px_rgba(16,185,129,0.18)]",
        dot: "bg-emerald-500",
        label: "EXCEL",
      };
    default:
      return {
        badgeBg: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
        glow: "group-hover:shadow-[0_12px_30px_-10px_rgba(99,102,241,0.18)]",
        dot: "bg-indigo-500",
        label: ext ? ext.toUpperCase() : "TỆP",
      };
  }
};

export const DocumentCard: React.FC<DocumentCardProps> = ({
  document,
  variant = "binder",
  onClick,
}) => {
  const ext = document.fileExtension?.toLowerCase() || "";
  const visual = getFileVisual(ext);

  // 1. DẠNG THẺ KỆ NỔI BẬT (4 tài liệu đề xuất trên cùng)
  if (variant === "binder") {
    return (
      <div
        onClick={() => onClick && onClick(document.id)}
        className={`group relative bg-[var(--bg-surface)] border border-[var(--rule)] hover:border-[var(--ink-3)]/60 rounded-2xl p-5 flex flex-col justify-between min-h-[215px] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.04)] ${visual.glow} hover:-translate-y-1 transition-all duration-300 cursor-pointer`}
      >
        {/* Phần trên: Huy hiệu định dạng + Nút mở */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold tracking-wide ${visual.badgeBg}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${visual.dot}`} />
              {visual.label}
            </span>

            <span className="w-7 h-7 rounded-full bg-[var(--bg-surface-2)] group-hover:bg-[var(--ink-1)] text-[var(--ink-3)] group-hover:text-[var(--bg-surface)] flex items-center justify-center transition-colors">
              <ArrowUpRight size={14} />
            </span>
          </div>

          {/* Tên tài liệu */}
          <h3 className="font-bold text-[15px] text-[var(--ink-1)] group-hover:text-[var(--primary)] leading-snug line-clamp-3 transition-colors">
            {document.title}
          </h3>
        </div>

        {/* Phần dưới: Chuyên mục + Tác giả & Lượt tải (Không dùng đường kẻ ngang) */}
        <div className="pt-5 space-y-2.5">
          {document.category && (
            <div className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-3)] max-w-full">
              <Folder size={12} className="shrink-0 opacity-70" />
              <span className="truncate">{document.category}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-5 h-5 rounded-full bg-[var(--bg-surface-2)] text-[var(--ink-2)] flex items-center justify-center text-[10px] font-bold shrink-0">
                {(document.author || "U").trim().charAt(0).toUpperCase()}
              </div>
              <span className="text-[var(--ink-2)] font-medium truncate">
                {document.author}
              </span>
            </div>

            <span className="inline-flex items-center gap-1 text-[var(--ink-3)] font-medium shrink-0">
              <Download size={12} />
              {document.downloads}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // 2. DẠNG HÀNG DANH SÁCH TINH GỌN (Các tài liệu bên dưới)
  return (
    <div
      onClick={() => onClick && onClick(document.id)}
      className="group py-3.5 px-4 -mx-4 rounded-2xl hover:bg-[var(--bg-surface)] flex items-center justify-between gap-4 transition-all duration-200 cursor-pointer"
    >
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        {/* Icon tệp bo tròn mềm mại */}
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${visual.badgeBg}`}
        >
          <FileText size={18} />
        </div>

        <div className="min-w-0 flex-1">
          <h4 className="font-semibold text-sm sm:text-[15px] text-[var(--ink-1)] group-hover:text-[var(--primary)] truncate transition-colors">
            {document.title}
          </h4>
          <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] mt-0.5 truncate">
            {document.category && (
              <>
                <span className="truncate max-w-[180px] text-[var(--ink-2)]">
                  {document.category}
                </span>
                <span>•</span>
              </>
            )}
            <span className="truncate">{document.author}</span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline shrink-0">{document.date}</span>
          </div>

          {document.chunkText && (
            <p className="text-xs text-[var(--ink-3)] mt-1.5 line-clamp-2 leading-relaxed">
              {document.chunkText}
            </p>
          )}
          
        </div>
      </div>

      {/* Cụm thông tin bên phải */}
      <div className="flex items-center gap-4 shrink-0">
        <span
          className={`hidden sm:inline-block px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider ${visual.badgeBg}`}
        >
          {visual.label}
        </span>

        <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-2)] w-12 justify-end">
          <Download size={13} className="text-[var(--ink-3)]" />
          {document.downloads}
        </span>

        <ArrowUpRight
          size={16}
          className="text-[var(--ink-4)] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-[var(--primary)] transition-all hidden sm:block"
        />
      </div>
    </div>
  );
};
