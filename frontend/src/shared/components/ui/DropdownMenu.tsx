import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export interface DropdownMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  variant?: "default" | "danger";
  disabled?: boolean;
  onSelect: () => void;
}

export interface DropdownMenuProps {
  trigger: (props: {
    isOpen: boolean;
    onClick: (e: React.MouseEvent) => void;
    "aria-expanded": boolean;
    "aria-haspopup": "menu";
  }) => React.ReactNode;
  header?: React.ReactNode;
  items: DropdownMenuItem[];
  align?: "left" | "right";
  side?: "bottom" | "top";
  className?: string;
  menuClassName?: string;
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  trigger,
  header,
  items,
  align = "right",
  side = "bottom",
  className,
  menuClassName,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const regularItems = items.filter((item) => item.variant !== "danger");
  const dangerItems = items.filter((item) => item.variant === "danger");

  return (
    <div ref={containerRef} className={cn("relative inline-flex", className)}>
      {trigger({
        isOpen: open,
        onClick: (e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        },
        "aria-expanded": open,
        "aria-haspopup": "menu",
      })}

      {open && (
        <div
          role="menu"
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "absolute z-50 min-w-48 rounded-xl border border-border bg-surface p-1 shadow-md",
            side === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5",
            align === "left" ? "left-0" : "right-0",
            menuClassName,
          )}
        >
          {header && (
            <div className="mb-1 border-b border-border px-2.5 py-2">{header}</div>
          )}

          {regularItems.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                if (item.disabled) return;
                setOpen(false);
                item.onSelect();
              }}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-ink transition-colors hover:bg-surface-subtle focus-visible:bg-surface-subtle focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              {item.icon && (
                <span className="inline-flex shrink-0 text-ink-2">{item.icon}</span>
              )}
              <span className="truncate">{item.label}</span>
            </button>
          ))}

          {dangerItems.length > 0 && regularItems.length > 0 && (
            <div className="my-1 border-t border-border" role="separator" />
          )}

          {dangerItems.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                if (item.disabled) return;
                setOpen(false);
                item.onSelect();
              }}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-danger-text transition-colors hover:bg-danger-soft focus-visible:bg-danger-soft focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              {item.icon && (
                <span className="inline-flex shrink-0">{item.icon}</span>
              )}
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
