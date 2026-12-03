import React from "react";
import { AlertTriangle, Info } from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "@shared/components/Button";

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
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
  cancelText = "Hủy bỏ",
  variant = "danger",
  isLoading = false,
}) => {
  const iconStyle =
    variant === "danger"
      ? "bg-[var(--red-fill)] text-[var(--red-text)] border-[var(--red-border)]"
      : variant === "warning"
        ? "bg-[var(--amber-fill)] text-[var(--amber-text)] border-[var(--amber-border)]"
        : "bg-[var(--primary-fill)] text-[var(--primary-text)] border-[var(--primary-border)]";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="flex items-start gap-3.5">
        <div
          className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 ${iconStyle}`}
          aria-hidden="true"
        >
          {variant === "primary" ? (
            <Info className="w-5 h-5" />
          ) : (
            <AlertTriangle className="w-5 h-5" />
          )}
        </div>
        <p className="text-sm text-[var(--ink-2)] leading-relaxed pt-0.5">
          {description}
        </p>
      </div>

      <div className="flex items-center justify-end gap-2.5 mt-6">
        <Button
          variant="secondary"
          onClick={onClose}
          disabled={isLoading}
        >
          {cancelText}
        </Button>
        <Button
          variant={variant === "danger" ? "danger" : "primary"}
          onClick={onConfirm}
          isLoading={isLoading}
        >
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
};
