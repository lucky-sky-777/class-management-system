import React from "react";
import { Download, Eye } from "lucide-react";
import type { ProfileDocument } from "../types";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";

export const ProfileDocumentCard: React.FC<{ doc: ProfileDocument }> = ({ doc }) => {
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
        <div className="bg-[var(--bg-surface)] rounded-xl border border-[var(--rule)] overflow-hidden flex flex-col hover:shadow-md transition-shadow cursor-pointer group">
            <div className={`h-28 ${topBgColor} flex items-center justify-center p-4 transition-colors`}>
                <DocumentIcon
                    extension={doc.extension}
                    size={32}
                    className="!bg-white !p-3 shadow-sm !rounded-lg"
                />
            </div>

            <div className="p-4 flex flex-col gap-2">
                <h4 className="text-sm font-bold text-[var(--ink-1)] truncate" title={doc.name}>
                    {doc.name}
                </h4>

                <div className="flex justify-between items-center text-xs text-[var(--ink-3)]">
                    <span className="inline-flex items-center gap-1">
                        <Download size={12} /> {doc.downloads}
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <Eye size={12} /> {doc.views}
                    </span>
                </div>
            </div>
        </div>
    );
};
