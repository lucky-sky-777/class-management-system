import React from "react";
import { SegmentedControl } from "@/components/lg";
import { cn } from "@/lib/cn";

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

export interface TabsProps<T extends string = string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  variant?: "pill" | "underline";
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
  if (variant === "pill") {
    return (
      <div className={cn("max-w-full overflow-x-auto no-scrollbar", className)}>
        <SegmentedControl<T>
          aria-label={ariaLabel}
          size="sm"
          value={value}
          onChange={onChange}
          options={items.map((item) => ({
            value: item.id,
            label:
              typeof item.count === "number"
                ? `${item.label} (${item.count})`
                : item.label,
          }))}
        />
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
        const isActive = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={cn(
              "relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3 py-2.5 text-ui-callout font-medium transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-strong",
              isActive
                ? "text-ink font-semibold"
                : "text-ink-2 hover:text-ink",
            )}
          >
            {item.icon && (
              <span className={cn("shrink-0", isActive ? "text-accent-strong" : "text-ink-3")}>
                {item.icon}
              </span>
            )}
            <span>{item.label}</span>
            {typeof item.count === "number" && (
              <span
                className={cn(
                  "rounded-pill px-1.5 py-0.5 text-ui-caption leading-none tabular-nums",
                  isActive
                    ? "bg-accent/10 text-accent-strong"
                    : "bg-surface-2 text-ink-2",
                )}
              >
                {item.count}
              </span>
            )}
            {isActive && (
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
