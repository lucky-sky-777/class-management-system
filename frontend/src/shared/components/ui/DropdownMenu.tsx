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
            "lg-menu absolute z-popover w-56 rounded-ui-card border border-hairline-strong bg-surface shadow-elev-2",
            side === "top" ? "bottom-full mb-2" : "top-full mt-2",
            align === "left" ? "left-0" : "right-0",
            menuClassName,
          )}
        >
          {header && (
            <div className="mb-1 border-b border-hairline px-2.5 py-2">{header}</div>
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
              className="lg-menu__item cursor-pointer transition-colors duration-fast disabled:cursor-not-allowed disabled:opacity-40"
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </button>
          ))}

          {dangerItems.length > 0 && regularItems.length > 0 && (
            <div className="lg-menu__sep" role="separator" />
          )}

          {dangerItems.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              data-destructive=""
              disabled={item.disabled}
              onClick={() => {
                if (item.disabled) return;
                setOpen(false);
                item.onSelect();
              }}
              className="lg-menu__item cursor-pointer transition-colors duration-fast disabled:cursor-not-allowed disabled:opacity-40"
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
