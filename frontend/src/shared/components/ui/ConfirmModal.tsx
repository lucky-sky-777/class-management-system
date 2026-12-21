import React from "react";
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
  return (
    <Modal
      isOpen={isOpen}
      onClose={isLoading ? () => {} : onClose}
      closeOnBackdrop={!isLoading}
      size="sm"
      title={title}
      footer={
        <div className="flex items-center justify-end gap-2.5">
          <Button variant="outline" size="sm" onClick={onClose} disabled={isLoading}>
            {cancelText}
          </Button>
          <Button
            variant={variant === "danger" ? "dangerSolid" : "primary"}
            size="sm"
            onClick={onConfirm}
            isLoading={isLoading}
            loadingText="Đang xử lý…"
          >
            {confirmText}
          </Button>
        </div>
      }
    >
      {description && (
        <div className="text-ui-body leading-relaxed whitespace-pre-line text-ink-2">
          {description}
        </div>
      )}
    </Modal>
  );
};
