import React from "react";
import * as Icons from "@/components/lg/icons";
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
  const iconNode =
    variant === "danger" ? (
      <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-danger/10 text-danger-text">
        <Icons.Warning size={20} />
      </div>
    ) : variant === "warning" ? (
      <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-warning/10 text-warning-text">
        <Icons.AlertCircle size={20} />
      </div>
    ) : (
      <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent-strong">
        <Icons.Info size={20} />
      </div>
    );

  return (
    <Modal
      isOpen={isOpen}
      onClose={isLoading ? () => {} : onClose}
      closeOnBackdrop={!isLoading}
      showCloseButton={false}
      size="sm"
      footer={
        <div className="flex items-center justify-end gap-2">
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
      <div className="flex items-start gap-3.5">
        {iconNode}
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold text-ink">{title}</h3>
          {description && (
            <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
              {description}
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
};
