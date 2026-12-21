import React, { useState } from "react";
import { Button, FormField, Input, Modal } from "@shared/components/ui";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

interface CreateFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (folderName: string) => void | Promise<void>;
}

export const CreateFolderModal: React.FC<CreateFolderModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [folderName, setFolderName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const showToast = useToastStore((state) => state.showToast);

  const handleClose = () => {
    if (isSubmitting) return;
    setError("");
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = folderName.trim();
    if (!trimmed) {
      setError("Vui lòng nhập tên thư mục.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      await Promise.resolve(onSubmit(trimmed));
      setFolderName("");
      showToast(`Đã tạo thư mục “${trimmed}”.`, ToastType.SUCCESS);
      onClose();
    } catch {
      setError("Không thể tạo thư mục. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      closeOnBackdrop={!isSubmitting}
      size="sm"
      mobileSheet
      title="Tạo thư mục mới"
      subtitle="Phân loại và sắp xếp tài liệu trong nhóm học."
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button
            type="submit"
            form="create-folder-form"
            variant="primary"
            isLoading={isSubmitting}
            loadingText="Đang tạo…"
            disabled={!folderName.trim()}
          >
            Tạo thư mục
          </Button>
        </div>
      }
    >
      <form id="create-folder-form" onSubmit={handleSubmit}>
        <FormField label="Tên thư mục" required error={error || undefined}>
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="text"
              data-autofocus
              value={folderName}
              onChange={(e) => {
                setFolderName(e.target.value);
                if (error) setError("");
              }}
              placeholder="Ví dụ: Bài giảng chương 1…"
              hasError={Boolean(error)}
            />
          )}
        </FormField>
      </form>
    </Modal>
  );
};
