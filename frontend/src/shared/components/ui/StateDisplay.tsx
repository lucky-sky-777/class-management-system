import React from "react";
import { Icons } from "@shared/components/icons";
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
      "flex flex-col items-center justify-center px-6 py-12 text-center",
      className,
    )}
  >
    <div className="mb-3 grid size-11 place-items-center rounded-xl border border-border bg-surface-subtle text-ink-2">
      {icon ?? <Icons.Inbox size={20} />}
    </div>
    <h3 className="text-sm font-semibold text-ink">{title}</h3>
    {description && (
      <p className="mt-1 max-w-sm text-sm text-ink-2">{description}</p>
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
      "flex flex-col items-center justify-center rounded-xl border border-border bg-surface px-6 py-10 text-center shadow-xs",
      className,
    )}
  >
    <div className="mb-3 grid size-11 place-items-center rounded-xl bg-danger-soft text-danger-text">
      <Icons.AlertCircle size={22} />
    </div>
    <h3 className="text-sm font-semibold text-ink">{title}</h3>
    {message && (
      <p className="mt-1 max-w-md break-words text-sm text-ink-2">{message}</p>
    )}
    {onRetry && (
      <Button
        variant="outline"
        size="sm"
        onClick={onRetry}
        leftIcon={<Icons.Refresh size={15} />}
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
  const padClass = size === "sm" ? "py-6" : size === "lg" ? "py-20" : "py-12";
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
      <Icons.Refresh size={20} className="animate-spin text-accent-text" />
      <span className="text-sm">{label}</span>
    </div>
  );
};

export const Skeleton: React.FC<{ className?: string }> = ({
  className = "h-4 w-full",
}) => <div aria-hidden="true" className={cn("ws-skeleton", className)} />;
