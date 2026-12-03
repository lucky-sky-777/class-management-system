import React from "react";
import { Inbox } from "lucide-react";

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
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-14 px-6 bg-[var(--bg-surface)] rounded-[var(--r-xl)] border border-[var(--rule)] ${className}`}
    >
      <div
        className="w-12 h-12 rounded-full bg-[var(--bg-surface-2)] border border-[var(--rule)] flex items-center justify-center text-[var(--ink-3)] mb-4"
        aria-hidden="true"
      >
        {icon ?? <Inbox className="w-5 h-5" />}
      </div>
      <h3 className="text-base font-semibold text-[var(--ink-1)] mb-1">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-[var(--ink-3)] max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};
