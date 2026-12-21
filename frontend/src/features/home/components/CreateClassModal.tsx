import React, { useState } from "react";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";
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
      subtitle="Khởi tạo không gian lưu trữ tài liệu và trao đổi nhóm."
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" size="sm" onClick={handleClose} disabled={isCreating}>
            Hủy
          </Button>
          <Button
            type="submit"
            form="create-class-form"
            variant="primary"
            size="sm"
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

        <fieldset className="space-y-2">
          <legend className="text-xs font-medium text-ink-2">
            Chế độ hiển thị
          </legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              aria-pressed={status === "PUBLIC"}
              onClick={() => setStatus("PUBLIC")}
              className={cn(
                "flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-left transition-colors duration-fast",
                status === "PUBLIC"
                  ? "border-accent-strong bg-accent/5"
                  : "border-hairline-strong bg-surface hover:bg-surface-2/60",
              )}
            >
              <Icons.Globe
                size={17}
                className={cn(
                  "mt-0.5 shrink-0",
                  status === "PUBLIC" ? "text-accent-strong" : "text-ink-3",
                )}
              />
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink">Công khai</p>
                <p className="mt-0.5 text-xs text-ink-2">
                  Ai có mã lớp đều có thể tham gia ngay.
                </p>
              </div>
            </button>

            <button
              type="button"
              aria-pressed={status === "PRIVATE"}
              onClick={() => setStatus("PRIVATE")}
              className={cn(
                "flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-left transition-colors duration-fast",
                status === "PRIVATE"
                  ? "border-accent-strong bg-accent/5"
                  : "border-hairline-strong bg-surface hover:bg-surface-2/60",
              )}
            >
              <Icons.Lock
                size={17}
                className={cn(
                  "mt-0.5 shrink-0",
                  status === "PRIVATE" ? "text-accent-strong" : "text-ink-3",
                )}
              />
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink">Riêng tư</p>
                <p className="mt-0.5 text-xs text-ink-2">
                  Cần chủ lớp duyệt yêu cầu tham gia.
                </p>
              </div>
            </button>
          </div>
        </fieldset>
      </form>
    </Modal>
  );
};
