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
        "rounded-ui-card border border-hairline bg-surface",
        padded && "p-card-ui",
        interactive &&
          "transition-colors duration-fast hover:border-hairline-strong",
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
      "flex items-start justify-between gap-3 border-b border-hairline px-card-ui py-3.5",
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
  <div className={cn("p-card-ui", className)} {...props}>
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
      "flex items-center justify-end gap-2 border-t border-hairline bg-canvas-subtle px-card-ui py-3",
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
      <h2 className="text-ui-title-2 text-ink">{title}</h2>
      {description && (
        <p className="mt-0.5 text-ui-callout text-ink-2">{description}</p>
      )}
    </div>
    {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
  </div>
);

export interface PageHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  meta,
  actions,
  className,
}) => (
  <div
    className={cn(
      "flex flex-col gap-3 border-b border-hairline pb-4 sm:flex-row sm:items-end sm:justify-between",
      className,
    )}
  >
    <div className="min-w-0 space-y-1">
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="text-ui-large-title text-ink">{title}</h1>
        {meta}
      </div>
      {description && (
        <p className="max-w-2xl text-ui-callout text-ink-2">{description}</p>
      )}
    </div>

    {actions && (
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {actions}
      </div>
    )}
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
      ? "text-accent-strong"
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
        "lg-ui-card lg-ui-card--pad",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-ui-callout text-ink-2">{label}</span>
        {icon && <span className="text-ink-3">{icon}</span>}
      </div>
      <div
        className={cn(
          "mt-1.5 text-ui-metric tabular-nums",
          valueClass,
        )}
      >
        {value}
      </div>
      {hint && <p className="mt-1 text-ui-caption text-ink-3">{hint}</p>}
    </div>
  );
};
