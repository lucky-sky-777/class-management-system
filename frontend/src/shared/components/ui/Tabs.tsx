import React, { useRef } from "react";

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
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    let nextIndex = -1;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % items.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + items.length) % items.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = items.length - 1;

    if (nextIndex !== -1) {
      event.preventDefault();
      onChange(items[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  if (variant === "pill") {
    return (
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={`inline-flex items-center gap-1 p-1 rounded-[var(--r-lg)] bg-[var(--bg-surface-2)] border border-[var(--rule)] overflow-x-auto no-scrollbar max-w-full ${className}`}
      >
        {items.map((item, idx) => {
          const isActive = item.id === value;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(item.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={[
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--r-md)] text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0",
                "transition-[background-color,color,box-shadow,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.97]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
                isActive
                  ? "bg-[var(--bg-surface)] text-[var(--primary)] shadow-[var(--shadow-xs)]"
                  : "text-[var(--ink-2)] hover:text-[var(--ink-1)]",
              ].join(" ")}
            >
              {item.icon && <span className="shrink-0">{item.icon}</span>}
              <span>{item.label}</span>
              {typeof item.count === "number" && (
                <span
                  className={[
                    "tabular-nums text-[11px] font-semibold px-1.5 py-0.5 rounded-full leading-none",
                    isActive
                      ? "bg-[var(--primary-fill)] text-[var(--primary-text)]"
                      : "bg-[var(--bg-surface-3)] text-[var(--ink-2)]",
                  ].join(" ")}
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
      className={`flex items-center gap-1 border-b border-[var(--rule)] overflow-x-auto no-scrollbar ${className}`}
    >
      {items.map((item, idx) => {
        const isActive = item.id === value;
        return (
          <button
            key={item.id}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(item.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={[
              "relative inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0",
              "transition-[color,background-color] duration-150 ease-[var(--ease-out)] rounded-t-[var(--r-sm)]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-inset",
              isActive
                ? "text-[var(--primary)]"
                : "text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]/60",
            ].join(" ")}
          >
            {item.icon && <span className="shrink-0">{item.icon}</span>}
            <span>{item.label}</span>
            {typeof item.count === "number" && (
              <span
                className={[
                  "tabular-nums text-[11px] font-semibold px-1.5 py-0.5 rounded-full leading-none",
                  isActive
                    ? "bg-[var(--primary-fill)] text-[var(--primary-text)]"
                    : "bg-[var(--bg-surface-2)] text-[var(--ink-3)]",
                ].join(" ")}
              >
                {item.count}
              </span>
            )}
            {isActive && (
              <span
                className="absolute bottom-0 left-2 right-2 h-0.5 bg-[var(--primary)] rounded-full"
                aria-hidden="true"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
