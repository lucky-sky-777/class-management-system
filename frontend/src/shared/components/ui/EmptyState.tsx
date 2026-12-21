import React from "react";

interface EmptyStateProps {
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
    className={`flex flex-col items-center justify-center text-center py-14 px-6 rounded-[var(--r-card)] bg-[var(--bg-surface)] border border-[var(--rule)] ${className}`}
  >
    {icon ? (
      <div
        className="w-11 h-11 rounded-[var(--r-control)] bg-[var(--bg-surface-2)] text-[var(--ink-2)] flex items-center justify-center mb-4"
        aria-hidden="true"
      >
        {icon}
      </div>
    ) : null}
    <h3 className="text-[15px] font-semibold text-[var(--ink-1)] tracking-[-0.01em]">
      {title}
    </h3>
    {description ? (
      <p className="text-[13px] text-[var(--ink-2)] mt-1.5 max-w-[42ch] leading-relaxed">
        {description}
      </p>
    ) : null}
    {action ? <div className="mt-5">{action}</div> : null}
  </div>
);
