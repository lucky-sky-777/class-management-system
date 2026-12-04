import React from "react";
import type { ProfileDocument } from "../types";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";
import { Download, Eye, Bookmark } from "lucide-react";

export const ProfileDocumentCard: React.FC<{
  doc: ProfileDocument;
  onClick?: () => void;
}> = ({ doc, onClick }) => {
  const getTopAccent = (ext: string) => {
    switch (ext.toLowerCase()) {
      case "docx":
      case "doc":
        return "bg-sky-500/10 dark:bg-sky-500/15";
      case "pptx":
      case "ppt":
        return "bg-amber-500/10 dark:bg-amber-500/15";
      case "xls":
      case "xlsx":
        return "bg-emerald-500/10 dark:bg-emerald-500/15";
      case "pdf":
        return "bg-rose-500/10 dark:bg-rose-500/15";
      default:
        return "bg-[var(--bg-surface-2)]";
    }
  };

  return (
    <div
      onClick={onClick}
      className="group bg-[var(--bg-surface)] rounded-2xl border border-[var(--ink-1)]/15 hover:border-[var(--primary)]/60 overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-0.5"
    >
      {/* Biểu tượng tài liệu */}
      <div
        className={`h-28 ${getTopAccent(doc.extension)} relative flex items-center justify-center p-4 border-b border-[var(--ink-1)]/10`}
      >
        <div className="w-12 h-12 rounded-2xl bg-[var(--bg-surface)] border border-[var(--ink-1)]/15 flex items-center justify-center group-hover:scale-105 transition-transform">
          <DocumentIcon extension={doc.extension} size={26} />
        </div>

        <span className="absolute top-3 right-3 font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-[var(--bg-surface)]/90 text-[var(--ink-1)] border border-[var(--ink-1)]/15">
          {doc.extension}
        </span>
      </div>

      {/* Thông tin tài liệu */}
      <div className="p-4 flex flex-col justify-between flex-1 gap-3">
        <div>
          <h4
            className="text-sm font-extrabold text-[var(--ink-1)] group-hover:text-[var(--primary)] transition-colors line-clamp-1"
            title={doc.name}
          >
            {doc.name}
          </h4>

          <p className="text-[11px] text-[var(--ink-3)] mt-1 line-clamp-2">
            {doc.description || "Chưa có mô tả"}
          </p>
        </div>

        {/* Thống kê tài liệu */}
        <div className="pt-2.5 border-t border-[var(--ink-1)]/10 flex items-center justify-between gap-2 text-xs text-[var(--ink-2)] font-semibold">
          <span className="flex items-center gap-1" title="Lượt xem">
            <Eye size={13} />
            {doc.views}
          </span>

          <span className="flex items-center gap-1" title="Lượt tải xuống">
            <Download size={13} />
            {doc.downloads}
          </span>

          <span className="flex items-center gap-1" title="Lượt đánh dấu">
            <Bookmark size={13} />
            {doc.likes}
          </span>
        </div>
      </div>
    </div>
  );
};
