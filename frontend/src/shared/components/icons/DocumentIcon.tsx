import React from "react";
import { cn } from "@/lib/cn";
import pdfIcon from "@/shared/components/icons/file_icon/pdf.png";
import wordIcon from "@/shared/components/icons/file_icon/docx.png";
import pptIcon from "@/shared/components/icons/file_icon/pptx.png";
import pngIcon from "@/shared/components/icons/file_icon/png.png";
import jpgIcon from "@/shared/components/icons/file_icon/jpg.png";
import videoIcon from "@/shared/components/icons/file_icon/mp4.png";
import defaultIcon from "@/shared/components/icons/file_icon/document.png";
import txtIcon from "@/shared/components/icons/file_icon/txt.png";

interface DocumentIconProps {
  extension: string;
  size?: number;
  className?: string;
}

export const DocumentIcon: React.FC<DocumentIconProps> = ({
  extension,
  size = 16,
  className = "",
}) => {
  const getIconSrc = (ext: string) => {
    switch (ext.toLowerCase()) {
      case "txt":
        return txtIcon;
      case "pdf":
        return pdfIcon;
      case "docx":
      case "doc":
        return wordIcon;
      case "pptx":
      case "ppt":
        return pptIcon;
      case "jpg":
        return jpgIcon;
      case "png":
      case "jpeg":
      case "webp":
        return pngIcon;
      case "mp4":
      case "mov":
      case "avi":
        return videoIcon;
      default:
        return defaultIcon;
    }
  };

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-ui-control bg-surface-2 p-2",
        className,
      )}
    >
      <img
        src={getIconSrc(extension)}
        alt={`${extension} icon`}
        style={{ width: size, height: size }}
        className="object-contain"
      />
    </div>
  );
};
