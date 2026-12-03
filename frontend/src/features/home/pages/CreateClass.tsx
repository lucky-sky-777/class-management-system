import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useHome } from "@features/home/hooks/useHome";
import { Modal } from "@shared/components/ui/Modal";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { Button } from "@shared/components/Button";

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
  const [status, setStatus] = useState("PUBLIC");

  const { createClassMutation, isCreating } = useHome();
  const showToast = useToastStore((state) => state.showToast);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!className.trim()) return;

    try {
      await createClassMutation({
        className: className,
        description: description,
        status: status,
      });
      showToast(`Đã tạo lớp “${className}” thành công!`, ToastType.SUCCESS);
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
    <Modal isOpen={isOpen} onClose={onClose} title="Tạo lớp học mới" size="sm">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="create-class-name" className="input-label">
            Tên lớp học
          </label>
          <div className="input-field">
            <input
              id="create-class-name"
              type="text"
              placeholder="Ví dụ: Lập trình .NET nâng cao…"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="create-class-desc" className="input-label">
            Mô tả ngắn
          </label>
          <div className="input-field">
            <textarea
              id="create-class-desc"
              rows={3}
              placeholder="Lớp học này dành cho…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="create-class-status" className="input-label">
            Chế độ hiển thị
          </label>
          <div className="input-field relative">
            <select
              id="create-class-status"
              className="appearance-none cursor-pointer pr-6"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="PUBLIC">Cộng đồng (Công khai)</option>
              <option value="PRIVATE">Nhóm kín (Riêng tư)</option>
            </select>
            <ChevronDown
              size={16}
              className="text-[var(--ink-3)] pointer-events-none shrink-0"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isCreating}
          >
            Hủy
          </Button>
          <Button type="submit" variant="primary" isLoading={isCreating}>
            {isCreating ? "Đang tạo…" : "Tạo lớp"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
