import React from "react";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";
import { Button } from "./Button";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className = "",
}) => (
  <div
    className={cn(
      "flex flex-col items-center justify-center px-4 py-12 text-center",
      className,
    )}
  >
    <div className="mb-3 grid size-11 place-items-center rounded-lg border border-hairline bg-surface-2 text-ink-3">
      {icon ?? <Icons.Inbox size={20} />}
    </div>
    <h3 className="text-sm font-semibold text-ink">{title}</h3>
    {description && (
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-2">
        {description}
      </p>
    )}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = "Không thể tải dữ liệu",
  message = "Đã xảy ra lỗi khi kết nối máy chủ. Vui lòng thử lại.",
  onRetry,
  retryLabel = "Thử lại",
  className = "",
}) => (
  <div
    role="alert"
    className={cn(
      "flex flex-col items-center justify-center rounded-[10px] border border-hairline bg-surface px-5 py-10 text-center shadow-elev-1",
      className,
    )}
  >
    <div className="mb-3 grid size-11 place-items-center rounded-lg bg-danger/10 text-danger-text">
      <Icons.AlertCircle size={20} />
    </div>
    <h3 className="text-sm font-semibold text-ink">{title}</h3>
    {message && (
      <p className="mt-1 max-w-md break-words text-xs leading-relaxed text-ink-2">
        {message}
      </p>
    )}
    {onRetry && (
      <Button
        variant="outline"
        size="sm"
        onClick={onRetry}
        leftIcon={<Icons.Refresh size={14} />}
        className="mt-4"
      >
        {retryLabel}
      </Button>
    )}
  </div>
);

export interface LoadingStateProps {
  label?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  label = "Đang tải…",
  className = "",
  size = "md",
}) => {
  const padClass = size === "sm" ? "py-6" : size === "lg" ? "py-24" : "py-14";
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-2.5 text-ink-2",
        padClass,
        className,
      )}
    >
      <Icons.Refresh size={18} className="animate-spin text-ink-3" />
      <span className="text-xs font-medium">{label}</span>
    </div>
  );
};

export const Skeleton: React.FC<{ className?: string }> = ({
  className = "h-4 w-full",
}) => <div className={cn("cm-skeleton", className)} aria-hidden="true" />;
