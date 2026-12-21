import React, { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Icons, usePrefersReducedMotion } from "@/components/lg";
import { cn } from "@/lib/cn";

let drawerLockCount = 0;
const drawerStack: string[] = [];

function lockBodyScroll() {
  if (typeof document === "undefined") return;
  drawerLockCount += 1;
  if (drawerLockCount === 1) {
    document.body.style.overflow = "hidden";
  }
}

function unlockBodyScroll() {
  if (typeof document === "undefined") return;
  drawerLockCount = Math.max(0, drawerLockCount - 1);
  if (drawerLockCount === 0) {
    document.body.style.overflow = "";
  }
}

export type DrawerSize = "sm" | "md" | "lg";

const SIZE_CLASSES: Record<DrawerSize, string> = {
  sm: "sm:max-w-md",
  md: "sm:max-w-lg",
  lg: "sm:max-w-xl",
};

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: DrawerSize;
  closeOnBackdrop?: boolean;
  showCloseButton?: boolean;
  side?: "right" | "left";
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = "md",
  closeOnBackdrop = true,
  showCloseButton = true,
  side = "right",
}) => {
  const titleId = useId();
  const instanceId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    drawerStack.push(instanceId);
    lockBodyScroll();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        drawerStack[drawerStack.length - 1] === instanceId
      ) {
        event.stopPropagation();
        onCloseRef.current();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    requestAnimationFrame(() => {
      if (panelRef.current && !panelRef.current.contains(document.activeElement)) {
        const autoFocusTarget = panelRef.current.querySelector<HTMLElement>(
          "[data-autofocus], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled])",
        );
        (autoFocusTarget ?? panelRef.current).focus({ preventScroll: true });
      }
    });

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      const idx = drawerStack.lastIndexOf(instanceId);
      if (idx !== -1) drawerStack.splice(idx, 1);
      unlockBodyScroll();
      if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === "function"
      ) {
        previousFocusRef.current.focus({ preventScroll: true });
      }
    };
  }, [isOpen, instanceId]);

  if (typeof document === "undefined") return null;

  const isRight = side === "right";

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          data-density="product"
          className={cn(
            "lg-root fixed inset-0 z-modal flex",
            isRight ? "justify-end" : "justify-start",
          )}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 bg-scrim"
            onClick={closeOnBackdrop ? onClose : undefined}
            aria-hidden="true"
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            tabIndex={-1}
            initial={
              reduce
                ? { opacity: 0 }
                : { opacity: 0, x: isRight ? "100%" : "-100%" }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              reduce
                ? { opacity: 0 }
                : { opacity: 0, x: isRight ? "100%" : "-100%" }
            }
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "relative flex h-dvh w-full flex-col bg-surface shadow-elev-3 outline-none",
              isRight ? "border-l border-hairline" : "border-r border-hairline",
              SIZE_CLASSES[size],
            )}
          >
            {(title || showCloseButton) && (
              <div className="flex shrink-0 items-start justify-between gap-3 border-b border-hairline px-5 py-4">
                <div className="min-w-0 flex-1">
                  {title && (
                    <h2
                      id={titleId}
                      className="break-words text-ui-title-2 text-ink"
                    >
                      {title}
                    </h2>
                  )}
                  {subtitle && (
                    <p className="mt-0.5 text-ui-callout text-ink-2">
                      {subtitle}
                    </p>
                  )}
                </div>
                {showCloseButton && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="ws-icon-btn lg-hit -mr-1 shrink-0"
                    aria-label="Đóng bảng"
                  >
                    <Icons.X size={18} />
                  </button>
                )}
              </div>
            )}

            <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto px-5 py-4">
              {children}
            </div>

            {footer && (
              <div className="pb-safe shrink-0 border-t border-hairline bg-canvas-subtle px-5 py-3.5 sm:py-3.5">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
