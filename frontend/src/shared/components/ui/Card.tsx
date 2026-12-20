import React from "react";
import { cn } from "@/lib/cn";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  padded?: boolean;
  as?: "div" | "section" | "article";
}

export const Card: React.FC<CardProps> = ({
  interactive = false,
  padded = false,
  as = "div",
  className = "",
  children,
  ...props
}) => {
  const Tag = as;
  return (
    <Tag
      className={cn(
        "rounded-xl border border-border bg-surface shadow-xs",
        padded && "p-5",
        interactive &&
          "transition-[border-color,box-shadow] duration-150 hover:border-border-strong hover:shadow-sm",
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = "",
  children,
  ...props
}) => (
  <div
    className={cn(
      "flex items-start justify-between gap-3 border-b border-border px-5 py-4",
      className,
    )}
    {...props}
  >
    {children}
  </div>
);

export const CardBody: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = "",
  children,
  ...props
}) => (
  <div className={cn("p-5", className)} {...props}>
    {children}
  </div>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = "",
  children,
  ...props
}) => (
  <div
    className={cn(
      "flex items-center justify-end gap-2 border-t border-border bg-surface-subtle px-5 py-3",
      className,
    )}
    {...props}
  >
    {children}
  </div>
);

export interface SectionHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  description,
  action,
  className = "",
}) => (
  <div
    className={cn(
      "flex flex-col justify-between gap-3 sm:flex-row sm:items-end",
      className,
    )}
  >
    <div className="min-w-0">
      <h2 className="text-lg font-semibold tracking-tight text-ink">{title}</h2>
      {description && (
        <p className="mt-0.5 text-sm text-ink-2">{description}</p>
      )}
    </div>
    {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
  </div>
);

export interface StatCardProps {
  label: string;
  value: React.ReactNode;
  hint?: string;
  tone?: "default" | "accent" | "success" | "warning" | "danger";
  icon?: React.ReactNode;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  hint,
  tone = "default",
  icon,
  className = "",
}) => {
  const valueClass =
    tone === "accent"
      ? "text-accent-text"
      : tone === "success"
        ? "text-success-text"
        : tone === "warning"
          ? "text-warning-text"
          : tone === "danger"
            ? "text-danger-text"
            : "text-ink";

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-surface p-5 shadow-xs",
        tone === "accent" && "border-accent/25 bg-accent-soft/40",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-ink-2">{label}</span>
        {icon && <span className="text-ink-3">{icon}</span>}
      </div>
      <div
        className={cn(
          "mt-2 text-2xl font-semibold tracking-tight tabular-nums",
          valueClass,
        )}
      >
        {value}
      </div>
      {hint && <p className="mt-1 text-xs text-ink-2">{hint}</p>}
    </div>
  );
};
