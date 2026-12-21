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
  menuClassName?: string;
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  trigger,
  header,
  items,
  align = "right",
  side = "bottom",
  menuClassName = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const regularItems = items.filter((item) => item.variant !== "danger");
  const dangerItems = items.filter((item) => item.variant === "danger");

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen((prev) => !prev);
  };

  const handleSelect = (item: DropdownMenuItem) => {
    if (item.disabled) return;
    setIsOpen(false);
    item.onSelect();
  };

  return (
    <div ref={containerRef} className="relative inline-flex">
      {trigger({
        isOpen,
        onClick: handleToggle,
        "aria-expanded": isOpen,
        "aria-haspopup": "menu",
      })}

      {isOpen && (
        <div
          role="menu"
          className={cn(
            "absolute z-popover min-w-48 rounded-lg border border-hairline-strong bg-surface p-1 shadow-elev-2",
            align === "left" ? "left-0" : "right-0",
            side === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5",
            menuClassName,
          )}
        >
          {header && (
            <div className="mb-1 border-b border-hairline px-2.5 py-2">
              {header}
            </div>
          )}

          {regularItems.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => handleSelect(item)}
              className={cn(
                "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm text-ink transition-colors duration-fast",
                "hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-none",
                "disabled:cursor-not-allowed disabled:opacity-45",
              )}
            >
              {item.icon && (
                <span className="shrink-0 text-ink-2">{item.icon}</span>
              )}
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
            </button>
          ))}

          {dangerItems.length > 0 && regularItems.length > 0 && (
            <div className="my-1 border-t border-hairline" role="separator" />
          )}

          {dangerItems.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => handleSelect(item)}
              className={cn(
                "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm text-danger-text transition-colors duration-fast",
                "hover:bg-danger/10 focus-visible:bg-danger/10 focus-visible:outline-none",
                "disabled:cursor-not-allowed disabled:opacity-45",
              )}
            >
              {item.icon && (
                <span className="shrink-0 text-danger-text">{item.icon}</span>
              )}
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
