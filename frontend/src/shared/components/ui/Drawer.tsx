import React, { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Icons } from "@shared/components/icons";
import { cn } from "@/lib/cn";

export type DrawerSize = "sm" | "md" | "lg";

const SIZE_CLASSES: Record<DrawerSize, string> = {
  sm: "w-full sm:w-96",
  md: "w-full sm:w-[28rem]",
  lg: "w-full sm:w-[34rem]",
};

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: DrawerSize;
  showBackdrop?: boolean;
  closeOnBackdrop?: boolean;
  zIndexClass?: string;
  bodyClassName?: string;
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  headerActions,
  children,
  footer,
  size = "md",
  showBackdrop = true,
  closeOnBackdrop = true,
  zIndexClass = "z-modal",
  bodyClassName,
}) => {
  const titleId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = showBackdrop ? document.body.style.overflow : "";
    if (showBackdrop) document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      if (showBackdrop) document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, showBackdrop]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          data-density="product"
          className={cn(
            "lg-root fixed inset-0 flex justify-end overscroll-contain",
            !showBackdrop && "pointer-events-none",
            zIndexClass,
          )}
        >
          {showBackdrop && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="absolute inset-0 bg-scrim"
              onClick={closeOnBackdrop ? onClose : undefined}
              aria-hidden="true"
            />
          )}

          <motion.aside
            ref={panelRef}
            role="dialog"
            aria-modal={showBackdrop}
            aria-labelledby={title ? titleId : undefined}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "pointer-events-auto relative flex h-full max-w-full flex-col border-l border-hairline bg-surface text-ink shadow-elev-3 outline-none",
              SIZE_CLASSES[size],
            )}
          >
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-hairline px-5 py-4 sm:px-6">
              <div className="min-w-0 flex-1">
                {title && (
                  <h2
                    id={titleId}
                    className="truncate text-ui-title-2 leading-snug text-ink"
                  >
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p className="mt-0.5 truncate text-ui-callout text-ink-2">{subtitle}</p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {headerActions}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Đóng"
                  title="Đóng (Esc)"
                  className="lg-press lg-hit inline-flex size-7 cursor-pointer items-center justify-center rounded-pill text-ink-2 transition-colors duration-fast hover:bg-ink/[0.06] hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                >
                  <Icons.X size={16} />
                </button>
              </div>
            </div>

            <div
              className={cn(
                "custom-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6 sm:py-5",
                bodyClassName,
              )}
            >
              {children}
            </div>

            {footer && (
              <div className="pb-safe shrink-0 border-t border-hairline bg-canvas-subtle px-5 py-3.5 sm:px-6">
                {footer}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
