import React from "react";
import {
  EmptyState as LGEmptyState,
  Icons,
  Skeleton as LGSkeleton,
  UICard,
} from "@/components/lg";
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
  <LGEmptyState
    icon={icon ?? <Icons.Inbox size={22} />}
    title={title}
    body={description}
    action={action}
    className={className}
  />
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
  <UICard
    as="div"
    className={cn(
      "grid justify-items-center gap-2 py-10 text-center",
      className,
    )}
  >
    <div
      role="alert"
      className="grid grid-cols-1 justify-items-center gap-2"
    >
      <div className="mb-1 grid size-11 place-items-center rounded-pill bg-danger/12 text-danger-text">
        <Icons.AlertCircle size={22} />
      </div>
      <h3 className="text-ui-title-3 text-ink">{title}</h3>
      {message && (
        <p className="max-w-md break-words text-ui-callout text-ink-2">
          {message}
        </p>
      )}
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          leftIcon={<Icons.Refresh size={16} />}
          className="mt-2"
        >
          {retryLabel}
        </Button>
      )}
    </div>
  </UICard>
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
        "flex flex-col items-center justify-center gap-3 text-ink-2",
        padClass,
        className,
      )}
    >
      <Icons.Refresh size={20} className="animate-spin text-ink-2" />
      <span className="text-ui-callout">{label}</span>
    </div>
  );
};

export const Skeleton: React.FC<{ className?: string }> = ({
  className = "h-4 w-full",
}) => <LGSkeleton className={className} />;
