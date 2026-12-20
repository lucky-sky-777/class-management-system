import React from "react";
import { Download } from "lucide-react";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";
import { Button } from "@shared/components/ui";

interface UnsupportedViewerPaneProps {
  ext: string;
  mode: "inline" | "fullscreen";
  onDownload?: () => void;
}

export const UnsupportedViewerPane: React.FC<UnsupportedViewerPaneProps> = ({
  ext,
  onDownload,
}) => {
  return (
    <div className="w-full h-full flex items-center justify-center p-6">
      <div className="text-center p-6 sm:p-8 bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] text-[var(--ink-2)] max-w-md flex flex-col items-center">
        <DocumentIcon extension={ext || "file"} size={40} className="mb-4 p-3 rounded-[var(--r-lg)]" />
        <h3 className="font-semibold text-[var(--ink-1)] mb-2 text-base">
          Định dạng {ext ? ext.toUpperCase() : "này"} không hỗ trợ xem trực tiếp
        </h3>
        <p className="text-xs sm:text-sm text-[var(--ink-3)] mb-5 leading-relaxed">
          Vui lòng tải tài liệu về thiết bị để mở bằng ứng dụng tương thích.
        </p>
        {onDownload && (
          <Button
            variant="primary"
            size="md"
            onClick={onDownload}
            leftIcon={<Download size={16} aria-hidden="true" />}
          >
            Tải tệp về máy
          </Button>
        )}
      </div>
    </div>
  );
};
