import React, { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  headerActions?: React.ReactNode;
  footer?: React.ReactNode;
  width?: "md" | "lg";
  children: React.ReactNode;
  closeOnBackdrop?: boolean;
  zIndexClass?: string;
}

const WIDTH_CLASSES: Record<"md" | "lg", string> = {
  md: "max-w-md",
  lg: "max-w-lg",
};

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  headerActions,
  footer,
  width = "md",
  children,
  closeOnBackdrop = true,
  zIndexClass = "z-modal",
}) => {
  const titleId = useId();
  const drawerRef = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (typeof document === "undefined" || !isOpen) return null;

  return createPortal(
    <div className={cn("fixed inset-0 flex justify-end", zIndexClass)}>
      <div
        className="absolute inset-0 bg-scrim"
        onClick={closeOnBackdrop ? onClose : undefined}
        aria-hidden="true"
      />

      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={cn(
          "relative flex h-dvh w-full flex-col border-l border-hairline bg-surface shadow-elev-3",
          WIDTH_CLASSES[width],
        )}
      >
        <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-hairline px-5">
          <div className="min-w-0 flex-1">
            {title && (
              <h2
                id={titleId}
                className="truncate text-sm font-semibold text-ink"
              >
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="truncate text-xs text-ink-2">{subtitle}</p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {headerActions}
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="cm-hit grid size-8 cursor-pointer place-items-center rounded-lg text-ink-3 transition-colors duration-fast hover:bg-surface-2 hover:text-ink"
            >
              <Icons.X size={18} />
            </button>
          </div>
        </div>

        <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto">
          {children}
        </div>

        {footer && (
          <div className="pb-safe shrink-0 border-t border-hairline bg-surface-2/60 px-5 py-3.5 sm:py-3.5">
            {footer}
          </div>
        )}
      </aside>
    </div>,
    document.body,
  );
};
