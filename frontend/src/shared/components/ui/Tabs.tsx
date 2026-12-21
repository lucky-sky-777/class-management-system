import React, { useId } from "react";
import { motion } from "motion/react";
import { usePrefersReducedMotion } from "@/components/lg/hooks";
import { cn } from "@/lib/cn";

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  count?: number;
  icon?: React.ReactNode;
  ariaLabel?: string;
}

export interface TabsProps<T extends string = string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  variant?: "underline" | "segmented" | "pill";
  ariaLabel?: string;
  className?: string;
}

export function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  variant = "underline",
  ariaLabel = "Danh sách tab",
  className = "",
}: TabsProps<T>) {
  const layoutGroupId = useId();
  const reduce = usePrefersReducedMotion();

  if (variant === "segmented" || variant === "pill") {
    return (
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={cn(
          "no-scrollbar inline-flex max-w-full items-center overflow-x-auto rounded-ui-control border border-hairline bg-canvas-subtle p-1",
          className,
        )}
      >
        {items.map((item) => {
          const active = item.id === value;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={item.ariaLabel}
              title={item.ariaLabel}
              onClick={() => onChange(item.id)}
              className={cn(
                "lg-press relative inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-ui-control px-3 text-ui-callout font-medium transition-colors duration-fast",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-inset",
                active ? "text-ink" : "text-ink-2 hover:text-ink",
              )}
            >
              {active && (
                <motion.span
                  layoutId={`${layoutGroupId}-indicator`}
                  className="lg-segment-indicator absolute inset-0 rounded-ui-control"
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { type: "spring", bounce: 0.15, duration: 0.35 }
                  }
                />
              )}
              {item.icon && (
                <span className="relative inline-flex shrink-0">{item.icon}</span>
              )}
              {item.label && <span className="relative">{item.label}</span>}
              {typeof item.count === "number" && (
                <span
                  className={cn(
                    "relative rounded bg-ink/[0.06] px-1.5 py-0.5 text-ui-caption font-medium tabular-nums leading-none text-ink-2",
                  )}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto border-b border-hairline",
        className,
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              "relative inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-t-ui-control px-3 py-2.5 text-ui-body transition-colors duration-fast",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-inset",
              active
                ? "font-semibold text-accent-strong"
                : "font-medium text-ink-2 hover:text-ink",
            )}
          >
            {item.icon && (
              <span
                className={cn(
                  "inline-flex shrink-0",
                  active ? "text-accent-strong" : "text-ink-3",
                )}
              >
                {item.icon}
              </span>
            )}
            <span>{item.label}</span>
            {typeof item.count === "number" && (
              <span
                className={cn(
                  "rounded px-1.5 py-0.5 text-ui-caption font-medium tabular-nums leading-none",
                  active
                    ? "bg-accent/[0.1] text-accent-strong"
                    : "bg-ink/[0.06] text-ink-2",
                )}
              >
                {item.count}
              </span>
            )}
            {active && (
              <span
                aria-hidden="true"
                className="absolute right-0 bottom-0 left-0 h-0.5 bg-accent-strong"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
