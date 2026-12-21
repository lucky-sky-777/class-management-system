import React, { useEffect } from "react";
import { createPortal } from "react-dom";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "danger" | "warning" | "accent";
  isLoading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  description,
  confirmLabel,
  cancelLabel = "Hủy",
  tone = "danger",
  isLoading = false,
  onConfirm,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  const confirmStyle =
    tone === "danger"
      ? "bg-[var(--red)] hover:bg-[var(--red-hover)] text-white"
      : tone === "warning"
        ? "bg-[var(--amber)] hover:opacity-90 text-white"
        : "bg-[var(--accent-fill)] hover:bg-[var(--accent-hover)] text-white";

  return createPortal(
    <div
      className="fixed inset-0 z-modal flex items-center justify-center p-4 bg-[var(--scrim)] backdrop-blur-[2px] animate-fade-in overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={() => !isLoading && onClose()}
    >
      <div
        className="w-full max-w-[400px] rounded-[var(--r-panel)] bg-[var(--bg-surface)] border border-[var(--rule-md)] shadow-[var(--shadow-lg)] p-6 animate-dialog-in"
        onClick={(e) => e.stopPropagation()}
      >
        <h3
          id="confirm-dialog-title"
          className="text-[17px] font-semibold text-[var(--ink-1)] tracking-[-0.015em]"
        >
          {title}
        </h3>
        <p className="text-[13px] text-[var(--ink-2)] mt-2 leading-relaxed">
          {description}
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isLoading}
            onClick={onClose}
            className="btn-ui btn-ui-secondary"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className={`btn-ui ${confirmStyle} disabled:opacity-60`}
          >
            {isLoading ? "Đang xử lý…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
