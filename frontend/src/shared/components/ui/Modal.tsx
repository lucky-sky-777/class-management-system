import React, { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const SIZE_MAP = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
};

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  size = "md",
  children,
  footer,
}) => {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    const prevFocused = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      prevFocused?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 animate-ui-fade"
      style={{ overscrollBehavior: "contain" }}
    >
      <div
        className="absolute inset-0 bg-[var(--scrim)]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={`relative flex flex-col w-full ${SIZE_MAP[size]} max-h-[90svh] bg-[var(--bg-surface)] rounded-[20px] border border-[var(--rule-md)] shadow-[var(--shadow-lg)] overflow-hidden animate-ui-dialog outline-none`}
      >
        {(title || description) && (
          <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[var(--rule)] shrink-0">
            <div className="min-w-0">
              {title ? (
                <h2
                  id={titleId}
                  className="text-[17px] font-semibold text-[var(--ink-1)] leading-6 tracking-[-0.015em]"
                >
                  {title}
                </h2>
              ) : null}
              {description ? (
                <p className="text-[13px] text-[var(--ink-3)] mt-0.5 leading-5">
                  {description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng hộp thoại"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors shrink-0 -mr-1 -mt-0.5"
            >
              <X size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        )}

        <div
          className="overflow-y-auto px-5 py-4 flex-1"
          style={{ overscrollBehavior: "contain" }}
        >
          {children}
        </div>

        {footer ? (
          <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-[var(--rule)] bg-[var(--bg-surface-2)]/60 shrink-0">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
};
