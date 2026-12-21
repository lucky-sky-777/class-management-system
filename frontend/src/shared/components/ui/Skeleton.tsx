import React from "react";

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = "" }) => (
  <div
    aria-hidden="true"
    className={`rounded-[var(--r-control)] bg-[var(--bg-surface-2)] animate-pulse ${className}`}
  />
);

export const LoadingView: React.FC<{ label?: string }> = ({
  label = "Đang tải…",
}) => (
  <div
    role="status"
    aria-live="polite"
    className="flex flex-col items-center justify-center min-h-[280px] gap-3 py-12"
  >
    <div className="w-6 h-6 rounded-full border-2 border-[var(--rule-md)] border-t-[var(--accent)] animate-spin" />
    <p className="text-[13px] text-[var(--ink-2)] font-medium">{label}</p>
  </div>
);
