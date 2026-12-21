import React from "react";
import { cn } from "@/lib/cn";

export interface PageHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  meta?: React.ReactNode;
  className?: string;
  headingAs?: "h1" | "h2";
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  actions,
  meta,
  className = "",
  headingAs = "h1",
}) => {
  const Heading = headingAs;

  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <Heading className="text-ui-title-1 text-ink">{title}</Heading>
          {meta}
        </div>
        {description && (
          <p className="max-w-measure text-ui-callout text-ink-2">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
};

export interface MetricStripItem {
  id: string;
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  tone?: "default" | "success" | "warning" | "danger" | "accent";
  onClick?: () => void;
  active?: boolean;
}

const VALUE_TONE_MAP: Record<NonNullable<MetricStripItem["tone"]>, string> = {
  default: "text-ink",
  success: "text-success-text",
  warning: "text-warning-text",
  danger: "text-danger-text",
  accent: "text-accent-strong",
};

export const MetricStrip: React.FC<{
  items: MetricStripItem[];
  className?: string;
}> = ({ items, className = "" }) => {
  const gridColsClass =
    items.length <= 2
      ? "grid-cols-2"
      : items.length === 3
        ? "grid-cols-1 sm:grid-cols-3"
        : "grid-cols-2 lg:grid-cols-4";

  return (
    <div
      className={cn(
        "grid overflow-hidden rounded-ui-card border border-hairline bg-surface divide-y divide-hairline sm:divide-y-0 sm:divide-x",
        gridColsClass,
        className,
      )}
    >
      {items.map((item) => {
        const content = (
          <>
            <span className="block truncate text-ui-subhead text-ink-2">
              {item.label}
            </span>
            <span
              className={cn(
                "mt-1 block text-ui-metric tabular-nums",
                VALUE_TONE_MAP[item.tone ?? "default"],
              )}
            >
              {item.value}
            </span>
            {item.hint && (
              <span className="mt-0.5 block truncate text-ui-caption text-ink-2">
                {item.hint}
              </span>
            )}
          </>
        );

        if (item.onClick) {
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-pressed={item.active}
              className={cn(
                "min-w-0 px-4 py-3.5 text-left transition-colors duration-fast hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-strong sm:px-5",
                item.active && "bg-accent/5 ring-1 ring-inset ring-accent-strong",
              )}
            >
              {content}
            </button>
          );
        }

        return (
          <div key={item.id} className="min-w-0 px-4 py-3.5 sm:px-5">
            {content}
          </div>
        );
      })}
    </div>
  );
};
