// src/features/profile/components/ProfileDocumentCard.tsx
import React from "react";
import type { ProfileDocument } from "../types";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";
import { Folder } from "lucide-react";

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
      {/* Nửa trên: Nền màu dịu hỗ trợ cả Dark mode */}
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

      {/* Nửa dưới: Thông tin */}
      <div className="p-4 flex flex-col justify-between flex-1 gap-3">
        <div>
          <h4
            className="text-sm font-extrabold text-[var(--ink-1)] group-hover:text-[var(--primary)] transition-colors line-clamp-1"
            title={doc.name}
          >
            {doc.name}
          </h4>

          <div className="flex items-center justify-between text-[11px] text-[var(--ink-3)] mt-1">
            <span className="font-semibold">{doc.size}</span>
            {doc.postedByMe && (
              <span className="px-2 py-0.5 rounded-md bg-[var(--primary)]/10 text-[var(--primary)] font-bold text-[10px]">
                Bạn đăng
              </span>
            )}
          </div>
        </div>

        <div className="pt-2.5 border-t border-[var(--ink-1)]/10 flex items-center gap-1.5 text-xs text-[var(--ink-2)] font-semibold">
          <Folder size={13} className="text-[var(--primary)] shrink-0" />
          <span className="truncate">{doc.groupName}</span>
        </div>
      </div>
    </div>
  );
};
