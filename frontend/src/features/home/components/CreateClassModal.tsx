import React, { useState } from "react";
import { Globe, Lock, Loader2 } from "lucide-react";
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
    if (!className.trim() || isCreating) return;

    try {
      await createClassMutation({
        className: className.trim(),
        description: description.trim(),
        status,
      });
      showToast(`Đã tạo nhóm "${className.trim()}" thành công.`, ToastType.SUCCESS);
      setClassName("");
      setDescription("");
      setStatus("PUBLIC");
      onClose();
    } catch {
      showToast("Không thể tạo nhóm. Vui lòng thử lại.", ToastType.ERROR);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isCreating ? () => {} : onClose}
      title="Tạo nhóm học mới"
      footer={
        <>
          <button
            type="button"
            className="btn-ui btn-ui-secondary"
            onClick={onClose}
            disabled={isCreating}
          >
            Hủy
          </button>
          <button
            type="submit"
            form="create-class-form"
            className="btn-ui btn-ui-primary"
            disabled={isCreating || !className.trim()}
          >
            {isCreating ? (
              <Loader2 size={14} className="animate-spin" aria-hidden="true" />
            ) : null}
            <span>{isCreating ? "Đang tạo..." : "Tạo nhóm"}</span>
          </button>
        </>
      }
    >
      <form id="create-class-form" onSubmit={handleSubmit} className="space-y-4">
        <p className="text-[13px] text-[var(--ink-2)] -mt-1">
          Khởi tạo không gian lưu trữ học liệu và quản lý thành viên.
        </p>

        <div>
          <label htmlFor="create-class-name" className="label-ui">
            Tên nhóm học <span className="text-[var(--red-text)]">*</span>
          </label>
          <input
            id="create-class-name"
            type="text"
            className="input-ui"
            placeholder="Ví dụ: Lập trình web nâng cao"
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            autoFocus
            required
          />
        </div>

        <div>
          <label htmlFor="create-class-desc" className="label-ui">
            Mô tả ngắn
          </label>
          <textarea
            id="create-class-desc"
            className="input-ui py-2.5 h-auto min-h-[84px] resize-none"
            placeholder="Giới thiệu mục tiêu hoặc môn học..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
        </div>

        <div>
          <span className="label-ui">Chế độ hiển thị</span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setStatus("PUBLIC")}
              aria-pressed={status === "PUBLIC"}
              className={`h-10 px-3 rounded-[var(--r-control)] border text-[13px] font-medium flex items-center justify-center gap-2 transition-colors ${
                status === "PUBLIC"
                  ? "bg-[var(--accent-subtle)] text-[var(--accent-text)] border-[var(--primary-border)]"
                  : "bg-[var(--bg-surface)] text-[var(--ink-2)] border-[var(--rule-md)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]"
              }`}
            >
              <Globe size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>Công khai</span>
            </button>
            <button
              type="button"
              onClick={() => setStatus("PRIVATE")}
              aria-pressed={status === "PRIVATE"}
              className={`h-10 px-3 rounded-[var(--r-control)] border text-[13px] font-medium flex items-center justify-center gap-2 transition-colors ${
                status === "PRIVATE"
                  ? "bg-[var(--accent-subtle)] text-[var(--accent-text)] border-[var(--primary-border)]"
                  : "bg-[var(--bg-surface)] text-[var(--ink-2)] border-[var(--rule-md)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]"
              }`}
            >
              <Lock size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>Riêng tư</span>
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
