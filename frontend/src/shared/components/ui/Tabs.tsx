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
  ariaLabel = "Danh sách tab",
  className = "",
}: TabsProps<T>) {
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
