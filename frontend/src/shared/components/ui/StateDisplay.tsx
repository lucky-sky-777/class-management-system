import React from "react";
import { AlertCircle, Inbox, Loader2, RefreshCw } from "lucide-react";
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
    className={`flex flex-col items-center justify-center text-center px-6 py-12 rounded-[var(--r-xl)] border border-dashed border-[var(--rule-md)] bg-[var(--bg-surface)] ${className}`}
  >
    <div
      className="w-12 h-12 rounded-full bg-[var(--bg-surface-2)] text-[var(--ink-3)] flex items-center justify-center mb-3.5"
      aria-hidden="true"
    >
      {icon ?? <Inbox className="w-5 h-5" />}
    </div>
    <h3 className="text-base font-semibold text-[var(--ink-1)]">{title}</h3>
    {description && (
      <p className="text-sm text-[var(--ink-3)] mt-1 max-w-md leading-relaxed">
        {description}
      </p>
    )}
    {action && <div className="mt-5">{action}</div>}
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
    className={`flex flex-col items-center justify-center text-center px-6 py-10 rounded-[var(--r-xl)] border border-[var(--red-border)] bg-[var(--red-fill)] ${className}`}
  >
    <div
      className="w-11 h-11 rounded-full bg-[var(--bg-surface)] text-[var(--red-text)] flex items-center justify-center mb-3 border border-[var(--red-border)]"
      aria-hidden="true"
    >
      <AlertCircle className="w-5 h-5" />
    </div>
    <h3 className="text-base font-semibold text-[var(--red-text)]">{title}</h3>
    {message && (
      <p className="text-sm text-[var(--red-text)]/90 mt-1 max-w-md break-words">
        {message}
      </p>
    )}
    {onRetry && (
      <Button
        variant="outline"
        size="sm"
        onClick={onRetry}
        leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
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
      className={`flex flex-col items-center justify-center gap-3 text-[var(--ink-3)] ${padClass} ${className}`}
    >
      <Loader2 className="w-6 h-6 animate-spin text-[var(--primary)]" aria-hidden="true" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
};

export const Skeleton: React.FC<{ className?: string }> = ({ className = "h-4 w-full" }) => (
  <div aria-hidden="true" className={`skeleton rounded-[var(--r-sm)] ${className}`} />
);
