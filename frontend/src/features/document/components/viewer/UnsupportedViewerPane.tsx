import React from "react";
import { Icons, DocumentIcon } from "@shared/components/icons";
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
    <div className="flex size-full items-center justify-center p-6">
      <div className="flex max-w-md flex-col items-center rounded-xl border border-border bg-surface p-8 text-center shadow-xs">
        <DocumentIcon extension={ext || "file"} size={40} className="mb-4" />
        <h3 className="mb-2 text-sm font-semibold text-ink">
          Định dạng {ext ? ext.toUpperCase() : "này"} không hỗ trợ xem trực tiếp
        </h3>
        <p className="mb-5 text-sm text-ink-2">
          Vui lòng tải tài liệu về thiết bị để mở bằng ứng dụng tương thích.
        </p>
        {onDownload && (
          <Button
            variant="primary"
            size="md"
            onClick={onDownload}
            leftIcon={<Icons.Download size={16} />}
          >
            Tải tệp về máy
          </Button>
        )}
      </div>
    </div>
  );
};
