import React, { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

// Ref-counted body scroll lock & topmost modal stack so nested modals work safely
let lockCount = 0;
const modalStack: string[] = [];

function lockBodyScroll() {
  if (typeof document === "undefined") return;
  lockCount += 1;
  if (lockCount === 1) {
    document.body.style.overflow = "hidden";
  }
}

function unlockBodyScroll() {
  if (typeof document === "undefined") return;
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) {
    document.body.style.overflow = "";
  }
}

export type ModalSize = "sm" | "md" | "lg" | "xl";

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: ModalSize;
  mobileSheet?: boolean;
  closeOnBackdrop?: boolean;
  showCloseButton?: boolean;
  zIndexClass?: string;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = "md",
  mobileSheet = false,
  closeOnBackdrop = true,
  showCloseButton = true,
  zIndexClass = "z-[500]",
}) => {
  const titleId = useId();
  const instanceId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    modalStack.push(instanceId);
    lockBodyScroll();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && modalStack[modalStack.length - 1] === instanceId) {
        event.stopPropagation();
        onCloseRef.current();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    // Move focus into dialog if focus isn't already inside
    requestAnimationFrame(() => {
      if (dialogRef.current && !dialogRef.current.contains(document.activeElement)) {
        const autoFocusTarget = dialogRef.current.querySelector<HTMLElement>(
          "[data-autofocus], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled])",
        );
        (autoFocusTarget ?? dialogRef.current).focus({ preventScroll: true });
      }
    });

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      const idx = modalStack.lastIndexOf(instanceId);
      if (idx !== -1) modalStack.splice(idx, 1);
      unlockBodyScroll();
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === "function") {
        previousFocusRef.current.focus({ preventScroll: true });
      }
    };
  }, [isOpen, instanceId]);

  if (!isOpen) return null;

  const modalContent = (
    <div
      className={[
        "fixed inset-0 flex justify-center",
        mobileSheet ? "items-end sm:items-center sm:p-6" : "items-center p-4 sm:p-6",
        zIndexClass,
      ].join(" ")}
    >
      {/* Backdrop */}
      <div
        className="modal-backdrop absolute inset-0 bg-[var(--bg-overlay)] backdrop-blur-[2px]"
        onClick={closeOnBackdrop ? onClose : undefined}
        aria-hidden="true"
      />

      {/* Dialog Surface */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        className={[
          "modal-surface relative flex flex-col w-full bg-[var(--bg-surface)] border border-[var(--rule-md)] shadow-[var(--shadow-lg)] overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] overscroll-contain",
          SIZE_CLASSES[size],
          mobileSheet
            ? "max-h-[92dvh] rounded-t-2xl sm:rounded-2xl"
            : "max-h-[90dvh] rounded-2xl",
        ].join(" ")}
      >
        {(title || showCloseButton) && (
          <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[var(--rule)] shrink-0 bg-[var(--bg-surface)]">
            <div className="min-w-0 flex-1">
              {title && (
                <div
                  id={titleId}
                  className="text-base font-bold text-[var(--ink-1)] leading-snug break-words"
                >
                  {title}
                </div>
              )}
              {subtitle && (
                <p className="text-xs text-[var(--ink-3)] mt-0.5 leading-snug">
                  {subtitle}
                </p>
              )}
            </div>
            {showCloseButton && (
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 -mr-1 -mt-0.5 rounded-[var(--r-md)] text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-[background-color,color,transform] duration-150 active:scale-[0.95] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        <div className="overflow-y-auto px-5 py-4 custom-scrollbar overscroll-contain flex-1 min-h-0">
          {children}
        </div>

        {footer && (
          <div className="px-5 py-3.5 border-t border-[var(--rule)] shrink-0 bg-[var(--bg-surface-2)] pb-safe sm:pb-3.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
