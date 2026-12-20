import React from "react";
import { AlertTriangle, Info, Trash2 } from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "./Button";

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: React.ReactNode;
  description?: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "warning" | "primary";
  isLoading?: boolean;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Xác nhận",
  cancelText = "Hủy",
  variant = "danger",
  isLoading = false,
}) => {
  const iconWrapClass =
    variant === "danger"
      ? "bg-[var(--red-fill)] border-[var(--red-border)] text-[var(--red-text)]"
      : variant === "warning"
        ? "bg-[var(--amber-fill)] border-[var(--amber-border)] text-[var(--amber-text)]"
        : "bg-[var(--primary-fill)] border-[var(--primary-border)] text-[var(--primary-text)]";

  return (
    <Modal
      isOpen={isOpen}
      onClose={isLoading ? () => {} : onClose}
      closeOnBackdrop={!isLoading}
      size="sm"
      zIndexClass="z-[550]"
      title={title}
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            {cancelText}
          </Button>
          <Button
            variant={variant === "danger" ? "dangerSolid" : "primary"}
            onClick={onConfirm}
            isLoading={isLoading}
            loadingText="Đang xử lý…"
          >
            {confirmText}
          </Button>
        </div>
      }
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${iconWrapClass}`}
          aria-hidden="true"
        >
          {variant === "danger" ? (
            <Trash2 className="w-4 h-4" />
          ) : variant === "warning" ? (
            <AlertTriangle className="w-4 h-4" />
          ) : (
            <Info className="w-4 h-4" />
          )}
        </div>
        <div className="text-sm text-[var(--ink-2)] leading-relaxed min-w-0 flex-1">
          {description}
        </div>
      </div>
    </Modal>
  );
};
