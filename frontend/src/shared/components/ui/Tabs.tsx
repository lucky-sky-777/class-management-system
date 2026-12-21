import React from "react";
import { cn } from "@/lib/cn";

export interface TabItem<T extends string = string> {
  id: T;
  label: React.ReactNode;
  count?: number;
  icon?: React.ReactNode;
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
  if (variant === "segmented" || variant === "pill") {
    return (
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={cn(
          "no-scrollbar inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-lg border border-hairline bg-surface-2 p-0.5",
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
                "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] px-3 text-xs font-medium transition-colors duration-fast",
                isActive
                  ? "bg-surface text-ink shadow-elev-1"
                  : "text-ink-2 hover:text-ink",
              )}
            >
              {item.icon && <span className="shrink-0">{item.icon}</span>}
              <span>{item.label}</span>
              {typeof item.count === "number" && (
                <span
                  className={cn(
                    "tabular-nums rounded px-1.5 py-0.5 text-[11px] leading-none",
                    isActive
                      ? "bg-surface-2 text-ink"
                      : "bg-surface-3/60 text-ink-3",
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
        const isActive = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={cn(
              "relative -mb-px inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border-b-2 px-3 text-sm transition-colors duration-fast",
              isActive
                ? "border-accent-strong font-medium text-ink"
                : "border-transparent text-ink-2 hover:border-hairline-strong hover:text-ink",
            )}
          >
            {item.icon && (
              <span
                className={cn(
                  "shrink-0",
                  isActive ? "text-accent-strong" : "text-ink-3",
                )}
              >
                {item.icon}
              </span>
            )}
            <span>{item.label}</span>
            {typeof item.count === "number" && (
              <span
                className={cn(
                  "tabular-nums rounded-md px-1.5 py-0.5 text-[11px] font-medium leading-none",
                  isActive
                    ? "bg-accent/10 text-accent-strong"
                    : "bg-surface-2 text-ink-3",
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
