import React, { useEffect, useRef, useState } from "react";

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
  menuClassName = "w-52",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const originClass =
    side === "bottom"
      ? align === "right"
        ? "origin-top-right top-full mt-1.5 right-0"
        : "origin-top-left top-full mt-1.5 left-0"
      : align === "right"
        ? "origin-bottom-right bottom-full mb-1.5 right-0"
        : "origin-bottom-left bottom-full mb-1.5 left-0";

  return (
    <div className="relative inline-flex" ref={containerRef}>
      {trigger({
        isOpen,
        onClick: (e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        },
        "aria-expanded": isOpen,
        "aria-haspopup": "menu",
      })}

      {isOpen && (
        <div
          role="menu"
          onClick={(e) => e.stopPropagation()}
          className={[
            "popover-surface absolute z-[200] rounded-[var(--r-lg)] border border-[var(--rule-md)] bg-[var(--bg-surface)] shadow-[var(--shadow-lg)] py-1 overflow-hidden",
            originClass,
            menuClassName,
          ].join(" ")}
        >
          {header && (
            <div className="px-3.5 py-2.5 border-b border-[var(--rule)]">{header}</div>
          )}
          <div className="py-1">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  if (item.disabled) return;
                  setIsOpen(false);
                  item.onSelect();
                }}
                className={[
                  "w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-sm font-medium",
                  "transition-[background-color,color] duration-120 ease-[var(--ease-out)]",
                  "focus-visible:outline-none focus-visible:bg-[var(--bg-surface-2)]",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                  item.variant === "danger"
                    ? "text-[var(--red-text)] hover:bg-[var(--red-fill)]"
                    : "text-[var(--ink-2)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]",
                ].join(" ")}
              >
                {item.icon && (
                  <span className="shrink-0 opacity-80" aria-hidden="true">
                    {item.icon}
                  </span>
                )}
                <span className="truncate min-w-0 flex-1">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
