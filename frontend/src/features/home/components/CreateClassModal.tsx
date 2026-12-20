import React, { useState } from "react";
import { Globe, Lock } from "lucide-react";
import { useHome } from "@features/home/hooks/useHome";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { Button, FormField, Input, Modal, Textarea } from "@shared/components/ui";

interface CreateClassModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateClassModal: React.FC<CreateClassModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [className, setClassName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"PUBLIC" | "PRIVATE">("PUBLIC");

  const { createClassMutation, isCreating } = useHome();
  const showToast = useToastStore((state) => state.showToast);

  const handleClose = () => {
    if (isCreating) return;
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = className.trim();
    if (!trimmedName) return;

    try {
      await createClassMutation({
        className: trimmedName,
        description: description.trim(),
        status,
      });
      showToast(`Đã tạo lớp “${trimmedName}” thành công.`, ToastType.SUCCESS);
      setClassName("");
      setDescription("");
      setStatus("PUBLIC");
      onClose();
    } catch (error) {
      showToast("Có lỗi xảy ra khi tạo lớp. Vui lòng thử lại.", ToastType.ERROR);
      console.error("Lỗi khi tạo lớp:", error);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      closeOnBackdrop={!isCreating}
      size="md"
      mobileSheet
      title="Tạo lớp học mới"
      subtitle="Khởi tạo không gian lưu trữ tài liệu và trao đổi nhóm"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" onClick={handleClose} disabled={isCreating}>
            Hủy
          </Button>
          <Button
            type="submit"
            form="create-class-form"
            variant="primary"
            isLoading={isCreating}
            loadingText="Đang tạo…"
            disabled={!className.trim()}
          >
            Tạo lớp
          </Button>
        </div>
      }
    >
      <form id="create-class-form" onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Tên lớp học" required>
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="text"
              data-autofocus
              placeholder="Ví dụ: Lập trình hướng đối tượng…"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              required
            />
          )}
        </FormField>

        <FormField label="Mô tả ngắn">
          {(fieldProps) => (
            <Textarea
              {...fieldProps}
              rows={3}
              placeholder="Mô tả mục đích hoặc môn học của lớp…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          )}
        </FormField>

        <fieldset className="space-y-1.5">
          <legend className="text-xs font-semibold text-[var(--ink-2)] mb-1">
            Chế độ hiển thị
          </legend>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              aria-pressed={status === "PUBLIC"}
              onClick={() => setStatus("PUBLIC")}
              className={[
                "flex items-center justify-center gap-2 py-2.5 px-3 text-sm font-semibold rounded-[var(--r-md)] border",
                "transition-[background-color,border-color,color,transform] duration-140 active:scale-[0.97]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
                status === "PUBLIC"
                  ? "bg-[var(--primary-fill)] text-[var(--primary-text)] border-[var(--primary)]"
                  : "bg-[var(--bg-surface)] text-[var(--ink-2)] border-[var(--rule-md)] hover:bg-[var(--bg-surface-2)]",
              ].join(" ")}
            >
              <Globe size={15} aria-hidden="true" />
              <span>Cộng đồng</span>
            </button>
            <button
              type="button"
              aria-pressed={status === "PRIVATE"}
              onClick={() => setStatus("PRIVATE")}
              className={[
                "flex items-center justify-center gap-2 py-2.5 px-3 text-sm font-semibold rounded-[var(--r-md)] border",
                "transition-[background-color,border-color,color,transform] duration-140 active:scale-[0.97]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
                status === "PRIVATE"
                  ? "bg-[var(--primary-fill)] text-[var(--primary-text)] border-[var(--primary)]"
                  : "bg-[var(--bg-surface)] text-[var(--ink-2)] border-[var(--rule-md)] hover:bg-[var(--bg-surface-2)]",
              ].join(" ")}
            >
              <Lock size={15} aria-hidden="true" />
              <span>Nhóm kín</span>
            </button>
          </div>
        </fieldset>
      </form>
    </Modal>
  );
};
