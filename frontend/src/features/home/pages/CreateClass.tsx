// src/features/home/components/CreateClassModal.tsx
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { useHome } from "@features/home/hooks/useHome";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { FolderPlus, Globe, Lock } from "lucide-react";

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

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity"
      onClick={onClose}
    >
      <div
        className="bg-[var(--bg-surface)] w-full max-w-md rounded-3xl border border-[var(--ink-1)]/20 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.35)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header có dải gradient nhẹ & icon viền đen mảnh */}
        <div className="px-6 pt-6 pb-4 bg-gradient-to-b from-[var(--primary)]/10 via-[var(--primary)]/3 to-transparent flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--ink-1)]/15 flex items-center justify-center shrink-0">
            <FolderPlus size={20} />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-[var(--ink-1)] tracking-tight">
              Tạo lớp học mới
            </h3>
            <p className="text-xs text-[var(--ink-2)] mt-0.5">
              Khởi tạo không gian lưu trữ tài liệu và thảo luận
            </p>
          </div>
        </div>

        {/* Form nhập liệu */}
        <form onSubmit={handleSubmit}>
          <div className="px-6 py-4 space-y-4">
            {/* Tên lớp */}
            <div>
              <label className="block text-xs font-bold text-[var(--ink-1)] mb-1.5">
                Tên lớp học *
              </label>
              <input
                type="text"
                className="w-full px-3.5 py-2.5 text-sm !bg-[var(--bg-surface-2)] focus:!bg-[var(--bg-surface)] !text-[var(--ink-1)] placeholder:text-[var(--ink-3)] border border-[var(--ink-1)]/20 focus:border-[var(--primary)] rounded-xl outline-none transition-all [color-scheme:light_dark]"
                placeholder="VD: Lập trình .NET nâng cao"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                required
              />
            </div>

            {/* Mô tả */}
            <div>
              <label className="block text-xs font-bold text-[var(--ink-1)] mb-1.5">
                Mô tả ngắn
              </label>
              <textarea
                className="w-full px-3.5 py-2.5 text-sm !bg-[var(--bg-surface-2)] focus:!bg-[var(--bg-surface)] !text-[var(--ink-1)] placeholder:text-[var(--ink-3)] border border-[var(--ink-1)]/20 focus:border-[var(--primary)] rounded-xl outline-none transition-all resize-none [color-scheme:light_dark]"
                placeholder="Lớp học này dành cho..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>

            {/* Trạng thái */}
            <div>
              <label className="block text-xs font-bold text-[var(--ink-1)] mb-1.5">
                Chế độ hiển thị
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setStatus("PUBLIC")}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-bold rounded-xl border transition-all ${
                    status === "PUBLIC"
                      ? "bg-[var(--primary)]/10 text-[var(--primary)] border-[var(--primary)]"
                      : "bg-[var(--bg-surface-2)] text-[var(--ink-2)] border-[var(--ink-1)]/15 hover:text-[var(--ink-1)]"
                  }`}
                >
                  <Globe size={14} />
                  <span>Cộng đồng</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStatus("PRIVATE")}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-bold rounded-xl border transition-all ${
                    status === "PRIVATE"
                      ? "bg-[var(--primary)]/10 text-[var(--primary)] border-[var(--primary)]"
                      : "bg-[var(--bg-surface-2)] text-[var(--ink-2)] border-[var(--ink-1)]/15 hover:text-[var(--ink-1)]"
                  }`}
                >
                  <Lock size={14} />
                  <span>Nhóm kín</span>
                </button>
              </div>
            </div>
          </div>

          {/* Footer chia 2 nút cân đối */}
          <div className="px-6 pb-6 pt-2 grid grid-cols-2 gap-3">
            <button
              type="button"
              className="w-full py-2.5 text-xs font-bold text-[var(--ink-1)] bg-[var(--bg-surface-2)] hover:opacity-80 border border-[var(--ink-1)]/15 rounded-xl transition-all"
              onClick={onClose}
              disabled={isCreating}
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="w-full py-2.5 text-xs font-bold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] border border-[var(--ink-1)]/20 rounded-xl transition-all active:scale-95 disabled:opacity-50"
              disabled={isCreating}
            >
              {isCreating ? "Đang tạo..." : "Tạo lớp"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};
