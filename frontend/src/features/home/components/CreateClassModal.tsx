import React, { useState } from "react";
import { Icons } from "@shared/components/icons";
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
      showToast(`Đã tạo nhóm “${trimmedName}” thành công.`, ToastType.SUCCESS);
      setClassName("");
      setDescription("");
      setStatus("PUBLIC");
      onClose();
    } catch (error) {
      showToast("Có lỗi xảy ra khi tạo nhóm. Vui lòng thử lại.", ToastType.ERROR);
      console.error("Lỗi khi tạo nhóm:", error);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      closeOnBackdrop={!isCreating}
      size="md"
      mobileSheet
      title="Tạo nhóm học mới"
      subtitle="Khởi tạo không gian lưu trữ tài liệu và trao đổi nhóm."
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
            Tạo nhóm
          </Button>
        </div>
      }
    >
      <form id="create-class-form" onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Tên nhóm học" required>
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
              placeholder="Mô tả mục đích hoặc chủ đề của nhóm…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          )}
        </FormField>

        <fieldset className="space-y-2">
          <legend className="text-[13px] font-medium text-ink">
            Chế độ hiển thị
          </legend>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              aria-pressed={status === "PUBLIC"}
              onClick={() => setStatus("PUBLIC")}
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-ui-control border px-3.5 py-2.5 text-left transition-colors",
                status === "PUBLIC"
                  ? "border-accent-strong bg-accent/[0.1] text-accent-strong"
                  : "border-hairline bg-surface text-ink hover:bg-canvas-subtle",
              )}
            >
              <Icons.Globe size={17} className="shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium leading-tight">Cộng đồng</p>
                <p className="text-[11px] opacity-80">Vào nhóm trực tiếp</p>
              </div>
            </button>
            <button
              type="button"
              aria-pressed={status === "PRIVATE"}
              onClick={() => setStatus("PRIVATE")}
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-ui-control border px-3.5 py-2.5 text-left transition-colors",
                status === "PRIVATE"
                  ? "border-accent-strong bg-accent/[0.1] text-accent-strong"
                  : "border-hairline bg-surface text-ink hover:bg-canvas-subtle",
              )}
            >
              <Icons.Lock size={17} className="shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium leading-tight">Nhóm kín</p>
                <p className="text-[11px] opacity-80">Cần duyệt thành viên</p>
              </div>
            </button>
          </div>
        </fieldset>
      </form>
    </Modal>
  );
};
