import React from "react";
import { Download } from "lucide-react";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";

interface UnsupportedViewerPaneProps {
  ext: string;
  mode: "inline" | "fullscreen";
  onDownload?: () => void;
}

export const UnsupportedViewerPane: React.FC<UnsupportedViewerPaneProps> = ({
  ext,
  mode,
  onDownload,
}) => {
  return (
    <div className="w-full h-full flex items-center justify-center p-6">
      <div className="text-center p-8 bg-[var(--bg-surface)] border border-[var(--rule)] rounded-2xl text-[var(--ink-2)] max-w-md shadow-sm flex flex-col items-center">
        <DocumentIcon extension={ext} size={40} className="mb-4 p-3 rounded-xl" />
        <h3 className="font-semibold text-[var(--ink-1)] mb-2 text-base sm:text-lg">
          Định dạng {ext ? ext.toUpperCase() : "này"} không hỗ trợ xem trực tiếp
        </h3>
        <p className="text-xs sm:text-sm text-[var(--ink-3)] mb-6">
          Vui lòng tải tài liệu về thiết bị để mở bằng ứng dụng tương thích
          {mode === "fullscreen"
            ? " hoặc sử dụng tính năng Hỏi đáp AI ở góc trên."
            : "."}
        </p>
        {onDownload && (
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--primary)] text-white rounded-xl text-sm font-semibold hover:opacity-90 transition-[transform,background-color,border-color,color,opacity,box-shadow] shadow-sm active:scale-95"
          >
            <Download size={17} /> Tải file về máy
          </button>
        )}
      </div>
    </div>
  );
};
