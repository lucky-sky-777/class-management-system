import React from "react";
import { Loader2 } from "lucide-react";

interface PageLoaderProps {
  label?: string;
  minHeight?: string;
}

export const PageLoader: React.FC<PageLoaderProps> = ({
  label = "Đang tải dữ liệu…",
  minHeight = "min-h-[360px]",
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center ${minHeight} gap-3 animate-fade-in`}
      role="status"
      aria-live="polite"
    >
      <Loader2
        className="w-7 h-7 text-[var(--primary)] animate-spin"
        aria-hidden="true"
      />
      <p className="text-sm font-medium text-[var(--ink-3)]">{label}</p>
    </div>
  );
};
