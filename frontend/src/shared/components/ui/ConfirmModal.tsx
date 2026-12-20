import React from "react";
import { Dialog } from "@/components/lg";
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
    <Dialog
      open={isOpen}
      onClose={isLoading ? () => {} : onClose}
      title={title}
      description={description}
      actions={
        <>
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
        </>
      }
    />
  );
};
