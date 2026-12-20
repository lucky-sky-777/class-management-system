import React from "react";
import type { ProfileDocument } from "../types";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";
import { Download, Eye, Bookmark } from "lucide-react";

function getTopAccent(ext: string) {
  switch (ext) {
    case "docx":
    case "doc":
      return "bg-[var(--primary-fill)]";
    case "pptx":
    case "ppt":
      return "bg-[var(--amber-fill)]";
    case "xls":
    case "xlsx":
      return "bg-[var(--green-fill)]";
    case "pdf":
      return "bg-[var(--red-fill)]";
    default:
      return "bg-[var(--bg-surface-2)]";
  }
}

export const ProfileDocumentCard: React.FC<{
  doc: ProfileDocument;
  onClick?: () => void;
}> = ({ doc, onClick }) => {
  const ext = (doc.extension || "").toLowerCase();
  const fmt = new Intl.NumberFormat("vi-VN");

  return (
    <button
      type="button"
      onClick={onClick}
      className="group hover-lift w-full text-left bg-[var(--bg-surface)] rounded-[var(--r-xl)] border border-[var(--rule)] overflow-hidden flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] active:scale-[0.985]"
    >
      <div
        className={`h-24 w-full ${getTopAccent(ext)} relative flex items-center justify-center p-4 border-b border-[var(--rule)]`}
      >
        <div className="w-11 h-11 rounded-[var(--r-lg)] bg-[var(--bg-surface)] border border-[var(--rule)] flex items-center justify-center shadow-[var(--shadow-xs)]">
          <DocumentIcon extension={ext || "file"} size={24} />
        </div>

        <span className="absolute top-2.5 right-2.5 font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-[var(--r-xs)] bg-[var(--bg-surface)] text-[var(--ink-1)] border border-[var(--rule-md)]">
          {ext || "TỆP"}
        </span>
      </div>

      <div className="p-4 flex flex-col justify-between flex-1 gap-3 w-full min-w-0">
        <div className="min-w-0">
          <h3
            className="text-sm font-semibold text-[var(--ink-1)] group-hover:text-[var(--primary)] transition-[color] duration-140 line-clamp-1"
            title={doc.name}
          >
            {doc.name}
          </h3>
          <p className="text-xs text-[var(--ink-3)] mt-1 line-clamp-2 min-h-[2rem]">
            {doc.description || "Chưa có mô tả"}
          </p>
        </div>

        <div className="pt-2.5 border-t border-[var(--rule)] flex items-center justify-between gap-2 text-xs text-[var(--ink-2)] font-medium tabular-nums">
          <span
            aria-label={`${fmt.format(doc.views)} lượt xem`}
            title="Lượt xem"
            className="inline-flex items-center gap-1"
          >
            <Eye size={13} className="text-[var(--ink-3)]" aria-hidden="true" />
            {fmt.format(doc.views)}
          </span>

          <span
            aria-label={`${fmt.format(doc.downloads)} lượt tải`}
            title="Lượt tải xuống"
            className="inline-flex items-center gap-1"
          >
            <Download size={13} className="text-[var(--ink-3)]" aria-hidden="true" />
            {fmt.format(doc.downloads)}
          </span>

          <span
            aria-label={`${fmt.format(doc.likes)} lượt lưu`}
            title="Lượt đánh dấu"
            className="inline-flex items-center gap-1"
          >
            <Bookmark size={13} className="text-[var(--ink-3)]" aria-hidden="true" />
            {fmt.format(doc.likes)}
          </span>
        </div>
      </div>
    </button>
  );
};
