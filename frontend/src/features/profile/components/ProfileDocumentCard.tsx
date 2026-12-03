import React from "react";
import type { ProfileDocument } from "../types";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";

export const ProfileDocumentCard: React.FC<{ doc: ProfileDocument }> = ({
  doc,
}) => {
  const getTopBgColor = (ext: string) => {
    switch (ext.toLowerCase()) {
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
  };

  const topBgColor = getTopBgColor(doc.extension);

  return (
    <div className="card hover:border-[var(--rule-md)] hover:shadow-[var(--shadow-sm)] transition-[border-color,box-shadow] duration-150 cursor-pointer flex flex-col">
      <div
        className={`h-24 ${topBgColor} border-b border-[var(--rule)] flex items-center justify-center p-4`}
      >
        <DocumentIcon
          extension={doc.extension}
          size={28}
          className="bg-[var(--bg-surface)] p-2.5 shadow-[var(--shadow-xs)] rounded-[var(--r-md)]"
        />
      </div>

      <div className="p-4 flex flex-col gap-2 min-w-0">
        <h4
          className="text-sm font-semibold text-[var(--ink-1)] truncate"
          title={doc.name}
        >
          {doc.name}
        </h4>

        <div className="flex justify-between items-center text-xs text-[var(--ink-3)] tabular-nums">
          <span>{doc.size}</span>
          {doc.postedByMe && <span>Bạn đăng</span>}
        </div>

        <hr />

        <p className="text-xs text-[var(--ink-3)] truncate">
          Nhóm: {doc.groupName}
        </p>
      </div>
    </div>
  );
};
