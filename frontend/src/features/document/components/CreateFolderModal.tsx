// src/features/classDocuments/components/CreateFolderModal.tsx
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { X, FolderPlus } from "lucide-react";

interface CreateFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (folderName: string) => void;
}

export const CreateFolderModal: React.FC<CreateFolderModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [folderName, setFolderName] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (folderName.trim()) {
      onSubmit(folderName.trim());
      setFolderName("");
      onClose();
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm transition-opacity"
      onClick={onClose}
    >
      <div
        className="bg-[var(--bg-surface)] w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl border border-[var(--ink-1)]/20 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.35)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Thanh kéo trên Mobile */}
        <div className="w-full flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 bg-[var(--ink-1)]/20 rounded-full" />
        </div>

        {/* Header có dải gradient nhẹ & icon viền đen mảnh */}
        <div className="px-6 pt-4 sm:pt-6 pb-4 bg-gradient-to-b from-[var(--primary)]/10 via-[var(--primary)]/3 to-transparent flex items-center justify-between gap-3.5">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--ink-1)]/15 flex items-center justify-center shrink-0">
              <FolderPlus size={20} />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[var(--ink-1)] tracking-tight">
                Tạo thư mục mới
              </h2>
              <p className="text-xs text-[var(--ink-2)] mt-0.5">
                Phân loại và sắp xếp tài liệu trong lớp
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form nhập liệu */}
        <form onSubmit={handleSubmit}>
          <div className="px-6 py-4">
            <label className="block text-xs font-bold text-[var(--ink-1)] mb-1.5">
              Tên thư mục *
            </label>
            <input
              type="text"
              autoFocus
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="VD: Bài giảng chương 1..."
              className="w-full px-3.5 py-2.5 text-sm !bg-[var(--bg-surface-2)] focus:!bg-[var(--bg-surface)] !text-[var(--ink-1)] placeholder:text-[var(--ink-3)] border border-[var(--ink-1)]/20 focus:border-[var(--primary)] rounded-xl outline-none transition-all [color-scheme:light_dark]"
            />
          </div>

          {/* Footer chia 2 nút cân đối */}
          <div className="px-6 pb-6 pt-2 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 text-xs font-bold text-[var(--ink-1)] bg-[var(--bg-surface-2)] hover:opacity-80 border border-[var(--ink-1)]/15 rounded-xl transition-all"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={!folderName.trim()}
              className="w-full py-2.5 text-xs font-bold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] border border-[var(--ink-1)]/20 rounded-xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Tạo mới
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};
