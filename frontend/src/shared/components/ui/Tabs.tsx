export interface TabOption<T extends string> {
  id: T;
  label: string;
  count?: number;
}

interface SegmentedTabsProps<T extends string> {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className = "",
}: SegmentedTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-0.5 p-1 rounded-full bg-[var(--bg-surface-2)] border border-[var(--rule)] overflow-x-auto no-scrollbar max-w-full ${className}`}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={[
              "inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0",
              "transition-[background-color,color,box-shadow] duration-150 ease-[var(--ease-out)]",
              active
                ? "bg-[var(--bg-surface)] text-[var(--ink-1)] shadow-[var(--shadow-xs)]"
                : "text-[var(--ink-2)] hover:text-[var(--ink-1)]",
            ].join(" ")}
          >
            <span>{opt.label}</span>
            {typeof opt.count === "number" ? (
              <span
                className={`text-[11px] tabular-nums ${
                  active ? "text-[var(--ink-2)]" : "text-[var(--ink-3)]"
                }`}
              >
                {opt.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
