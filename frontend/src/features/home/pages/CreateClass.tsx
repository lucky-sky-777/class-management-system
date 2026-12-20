import React, { useState } from "react";
import { Button, SegmentedControl, UIInput } from "@/components/lg";
import { useHome } from "@features/home/hooks/useHome";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { Modal } from "@shared/components/ui/Modal";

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!className.trim()) return;

    try {
      await createClassMutation({
        className,
        description,
        status,
      });
      showToast(`Đã tạo lớp "${className}" thành công!`, ToastType.SUCCESS);
      setClassName("");
      setDescription("");
      setStatus("PUBLIC");
      onClose();
    } catch (error) {
      showToast("Có lỗi xảy ra khi tạo lớp.", ToastType.ERROR);
      console.error("Lỗi khi tạo lớp:", error);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tạo lớp học mới"
      footer={
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="ui"
            onClick={onClose}
            disabled={isCreating}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            form="create-class-form"
            variant="accent"
            size="ui"
            disabled={isCreating || !className.trim()}
          >
            {isCreating ? "Đang tạo..." : "Tạo lớp"}
          </Button>
        </div>
      }
    >
      <form id="create-class-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="create-class-name" className="text-ui-subhead text-ink-2">
            Tên lớp học
          </label>
          <UIInput
            id="create-class-name"
            type="text"
            placeholder="VD: Lập trình .NET nâng cao"
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="create-class-desc" className="text-ui-subhead text-ink-2">
            Mô tả ngắn
          </label>
          <textarea
            id="create-class-desc"
            placeholder="Lớp học này dành cho..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full resize-none rounded-ui-control border border-transparent bg-ink/[0.05] px-3 py-2 text-ui-body text-ink outline-none placeholder:text-ink-3 focus:border-accent-strong focus:bg-surface focus:ring-2 focus:ring-accent/20"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-ui-subhead text-ink-2">Chế độ hiển thị</span>
          <SegmentedControl
            aria-label="Chế độ hiển thị"
            size="sm"
            block
            options={[
              { value: "PUBLIC", label: "Cộng đồng" },
              { value: "PRIVATE", label: "Nhóm kín" },
            ]}
            value={status}
            onChange={(val) => setStatus(val as "PUBLIC" | "PRIVATE")}
          />
        </div>
      </form>
    </Modal>
  );
};
