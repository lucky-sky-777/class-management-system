import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { Button, Icons } from "@/components/lg";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, footer }) => {
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const modalContent = (
    <div
      className="lg-root fixed inset-0 z-modal flex items-center justify-center p-4"
      data-density="product"
    >
      <div
        className="absolute inset-0 bg-scrim transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className="relative flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-ui-window bg-surface shadow-elev-3 outline-none ring-1 ring-hairline"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-hairline px-card-ui py-3.5">
          <div className="min-w-0 truncate text-ui-title-2 text-ink">{title}</div>
          <Button
            type="button"
            variant="ghost"
            size="icon-ui"
            onClick={onClose}
            aria-label="Đóng"
          >
            <Icons.X size={18} />
          </Button>
        </div>

        <div className="overflow-y-auto p-card-ui">{children}</div>

        {footer && (
          <div className="shrink-0 border-t border-hairline bg-canvas-subtle px-card-ui py-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
