import React from "react";
import { Button } from "./Button";

export const SkeletonLine: React.FC<{ className?: string }> = ({ className = "h-4 w-full" }) => (
  <div className={`skeleton rounded-md ${className}`} aria-hidden="true" />
);

export const LoadingPanel: React.FC<{ label?: string }> = ({ label = "Đang tải dữ liệu…" }) => (
  <div
    className="flex flex-col items-center justify-center py-16 gap-3 text-[var(--ink-3)]"
    role="status"
    aria-live="polite"
  >
    <span
      className="w-6 h-6 rounded-full border-2 border-[var(--rule-md)] border-t-[var(--ink-1)] animate-spin"
      aria-hidden="true"
    />
    <p className="text-[13px] font-medium text-[var(--ink-3)]">{label}</p>
  </div>
);

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}> = ({ icon, title, description, actionLabel, onAction, className = "" }) => (
  <div
    className={`bg-[var(--bg-surface)] border border-[var(--rule)] rounded-2xl px-6 py-12 text-center flex flex-col items-center gap-2.5 ${className}`}
  >
    {icon ? (
      <div
        className="w-10 h-10 rounded-full bg-[var(--bg-surface-2)] text-[var(--ink-3)] flex items-center justify-center mb-1"
        aria-hidden="true"
      >
        {icon}
      </div>
    ) : null}
    <h3 className="text-[15px] font-semibold text-[var(--ink-1)]">{title}</h3>
    {description ? (
      <p className="text-[13px] text-[var(--ink-3)] max-w-sm leading-5">
        {description}
      </p>
    ) : null}
    {actionLabel && onAction ? (
      <div className="pt-2">
        <Button variant="secondary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      </div>
    ) : null}
  </div>
);

export const ErrorState: React.FC<{
  title?: string;
  description?: string;
  onRetry?: () => void;
}> = ({
  title = "Không thể tải dữ liệu",
  description = "Đã xảy ra lỗi khi kết nối máy chủ. Vui lòng thử lại.",
  onRetry,
}) => (
  <div
    role="alert"
    className="bg-[var(--bg-surface)] border border-[var(--red-border)] rounded-2xl px-6 py-10 text-center flex flex-col items-center gap-2.5 max-w-md mx-auto"
  >
    <h3 className="text-[15px] font-semibold text-[var(--red-text)]">{title}</h3>
    <p className="text-[13px] text-[var(--ink-2)] leading-5">{description}</p>
    {onRetry ? (
      <div className="pt-2">
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Thử lại
        </Button>
      </div>
    ) : null}
  </div>
);
