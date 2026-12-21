import React, { useState } from "react";
import { Globe, Lock } from "lucide-react";
import { useHome } from "@features/home/hooks/useHome";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { Modal } from "@shared/components/ui/Modal";
import { Button } from "@shared/components/ui/Button";
import { Input, Textarea } from "@shared/components/ui/Input";

interface CreateClassModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CreateClassForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [className, setClassName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"PUBLIC" | "PRIVATE">("PUBLIC");

  const { createClassMutation, isCreating } = useHome();
  const showToast = useToastStore((state) => state.showToast);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!className.trim()) return;

    try {
      await createClassMutation({
        className: className.trim(),
        description: description.trim(),
        status,
      });
      showToast(`Đã tạo lớp "${className.trim()}" thành công.`, ToastType.SUCCESS);
      onClose();
    } catch (error) {
      showToast("Có lỗi xảy ra khi tạo lớp.", ToastType.ERROR);
      console.error("Lỗi khi tạo lớp:", error);
    }
  };

  return (
    <Modal
      isOpen
      onClose={() => !isCreating && onClose()}
      size="sm"
      title="Tạo lớp học mới"
      description="Khởi tạo không gian lưu trữ tài liệu và cộng tác"
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={isCreating}
          >
            Hủy bỏ
          </Button>
          <Button
            variant="accent"
            size="sm"
            onClick={() => void handleSubmit()}
            disabled={isCreating || !className.trim()}
            isLoading={isCreating}
          >
            {isCreating ? "Đang tạo…" : "Tạo lớp"}
          </Button>
        </>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <Input
          label="Tên lớp học *"
          placeholder="VD: Lập trình .NET nâng cao"
          value={className}
          onChange={(e) => setClassName(e.target.value)}
          required
          autoFocus
        />

        <Textarea
          label="Mô tả ngắn"
          placeholder="Lớp học này dành cho…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />

        <fieldset className="space-y-1.5">
          <legend className="text-[13px] font-medium text-[var(--ink-1)]">
            Chế độ hiển thị
          </legend>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={status === "PUBLIC"}
              onClick={() => setStatus("PUBLIC")}
              className={`flex items-center justify-center gap-2 h-9 px-3 text-[13px] font-medium rounded-[10px] border transition-colors ${
                status === "PUBLIC"
                  ? "bg-[var(--primary-fill)] text-[var(--primary-text)] border-[var(--primary-border)]"
                  : "bg-[var(--bg-surface)] text-[var(--ink-2)] border-[var(--rule)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]"
              }`}
            >
              <Globe size={14} aria-hidden="true" />
              <span>Cộng đồng</span>
            </button>
            <button
              type="button"
              aria-pressed={status === "PRIVATE"}
              onClick={() => setStatus("PRIVATE")}
              className={`flex items-center justify-center gap-2 h-9 px-3 text-[13px] font-medium rounded-[10px] border transition-colors ${
                status === "PRIVATE"
                  ? "bg-[var(--primary-fill)] text-[var(--primary-text)] border-[var(--primary-border)]"
                  : "bg-[var(--bg-surface)] text-[var(--ink-2)] border-[var(--rule)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]"
              }`}
            >
              <Lock size={14} aria-hidden="true" />
              <span>Nhóm kín</span>
            </button>
          </div>
        </fieldset>
      </form>
    </Modal>
  );
};

export const CreateClassModal: React.FC<CreateClassModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;
  return <CreateClassForm onClose={onClose} />;
};
