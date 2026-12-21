import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-modal flex items-center justify-center p-4 sm:p-6 animate-fade-in overscroll-contain"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="absolute inset-0 bg-[var(--scrim)] backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative flex flex-col w-full max-w-lg max-h-[88dvh] bg-[var(--bg-surface)] rounded-[var(--r-panel)] border border-[var(--rule-md)] shadow-[var(--shadow-lg)] overflow-hidden animate-dialog-in">
        {title ? (
          <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--rule)] shrink-0">
            <h2 className="text-[16px] font-semibold text-[var(--ink-1)] tracking-[-0.015em] truncate pr-4">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors shrink-0"
              aria-label="Đóng hộp thoại"
            >
              <X size={18} strokeWidth={1.75} />
            </button>
          </div>
        ) : null}

        <div className="overflow-y-auto p-5 overscroll-contain">{children}</div>

        {footer ? (
          <div className="px-5 py-3.5 border-t border-[var(--rule)] shrink-0 bg-[var(--bg-surface-2)]/60 flex items-center justify-end gap-2">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
};
