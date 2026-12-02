// src/features/classDocuments/components/UploadDocumentModal.tsx
import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  CloudUpload,
  Trash2,
  File as FileIcon,
  Loader2,
} from "lucide-react";
import type { FolderItem } from "@features/document/types";

interface UploadDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  folders: FolderItem[];
  defaultFolderId?: string | number;
  onUpload?: (
    folderId: string,
    files: File[],
    description: string,
  ) => Promise<void>;
}

export const UploadDocumentModal: React.FC<UploadDocumentModalProps> = ({
  isOpen,
  onClose,
  folders = [],
  defaultFolderId,
  onUpload,
}) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<string>(
    defaultFolderId ? String(defaultFolderId) : "",
  );
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSelectedFolder(defaultFolderId ? String(defaultFolderId) : "");
  }, [defaultFolderId, isOpen]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setSelectedFiles((prev) => [...prev, ...filesArray]);
    }
  };

  const removeFile = (indexToRemove: number) => {
    setSelectedFiles((prev) =>
      prev.filter((_, index) => index !== indexToRemove),
    );
  };

  const totalSizeMB =
    selectedFiles.reduce((acc, file) => acc + file.size, 0) / (1024 * 1024);

  const handleSubmit = async () => {
    if (selectedFiles.length === 0) {
      alert("Vui lòng chọn ít nhất một tệp để tải lên.");
      return;
    }
    if (!selectedFolder) {
      alert("Vui lòng chọn thư mục chứa tài liệu.");
      return;
    }

    try {
      setIsSubmitting(true);
      if (onUpload) {
        await onUpload(selectedFolder, selectedFiles, description);
      }
      setSelectedFiles([]);
      setDescription("");
      setTags("");
      onClose();
    } catch {
      alert("Có lỗi xảy ra khi tải lên tài liệu. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm transition-opacity"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        className="bg-[var(--bg-surface)] w-full sm:max-w-[560px] rounded-t-3xl sm:rounded-3xl border border-[var(--ink-1)]/20 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.35)] flex flex-col max-h-[95dvh] sm:max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Thanh kéo trên mobile */}
        <div className="w-full flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 bg-[var(--ink-1)]/20 rounded-full" />
        </div>

        {/* Header có dải gradient nhẹ & icon viền đen mảnh */}
        <div className="px-6 pt-4 sm:pt-6 pb-4 bg-gradient-to-b from-[var(--primary)]/10 via-[var(--primary)]/3 to-transparent flex items-center justify-between gap-3.5">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--ink-1)]/15 flex items-center justify-center shrink-0">
              <CloudUpload size={20} />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[var(--ink-1)] tracking-tight">
                Tải lên tài liệu
              </h2>
              <p className="text-xs text-[var(--ink-2)] mt-0.5">
                Hỗ trợ doc, docx, pdf, pptx, txt, png, jpg, webp
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-2 rounded-xl text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-4 overflow-y-auto flex flex-col gap-4 custom-scrollbar">
          {/* Vùng kéo thả / chọn tệp */}
          <div
            className="border-2 border-dashed border-[var(--primary)]/40 bg-[var(--primary)]/5 hover:bg-[var(--primary)]/10 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all active:scale-[0.99]"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-11 h-11 rounded-2xl bg-[var(--bg-surface)] text-[var(--primary)] border border-[var(--ink-1)]/15 flex items-center justify-center mb-2.5">
              <CloudUpload size={22} />
            </div>
            <p className="text-sm text-[var(--ink-1)] font-bold">
              Chạm để chọn tệp{" "}
              <span className="hidden sm:inline font-medium text-[var(--ink-2)]">
                hoặc kéo thả vào đây
              </span>
            </p>
            <p className="text-xs text-[var(--ink-3)] mt-1">
              Tối đa 100MB/tệp, tổng dung lượng 500MB
            </p>
            <input
              type="file"
              multiple
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".doc,.docx,.pdf,.pptx,.png,.jpg,.jpeg,.webp,.txt"
            />
          </div>

          {/* Danh sách tệp đã chọn */}
          {selectedFiles.length > 0 && (
            <div className="flex flex-col gap-2">
              {selectedFiles.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2.5 px-3 border border-[var(--ink-1)]/15 rounded-xl bg-[var(--bg-surface-2)]/70"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="bg-[var(--bg-surface)] border border-[var(--ink-1)]/15 p-2 rounded-lg text-[var(--primary)] shrink-0">
                      <FileIcon size={16} />
                    </div>
                    <div className="flex flex-col overflow-hidden">
                      <span className="text-xs font-bold text-[var(--ink-1)] truncate">
                        {file.name}
                      </span>
                      <span className="text-[11px] text-[var(--ink-3)]">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    disabled={isSubmitting}
                    className="text-[var(--ink-3)] hover:text-[var(--red-text)] transition-colors p-2 rounded-lg hover:bg-[var(--red-fill)] shrink-0"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Form nhập liệu */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[var(--ink-1)] mb-1.5">
                Chọn thư mục *
              </label>
              <select
                value={selectedFolder}
                onChange={(e) => setSelectedFolder(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm !bg-[var(--bg-surface-2)] focus:!bg-[var(--bg-surface)] !text-[var(--ink-1)] border border-[var(--ink-1)]/20 focus:border-[var(--primary)] rounded-xl outline-none transition-all [color-scheme:light_dark]"
              >
                <option value="">-- Chọn thư mục --</option>
                {folders?.map((folder) => (
                  <option key={folder.id} value={folder.id}>
                    {folder.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--ink-1)] mb-1.5">
                Từ khóa (Tags)
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="VD: NCKH, QNU, KTPM..."
                className="w-full px-3.5 py-2.5 text-sm !bg-[var(--bg-surface-2)] focus:!bg-[var(--bg-surface)] !text-[var(--ink-1)] placeholder:text-[var(--ink-3)] border border-[var(--ink-1)]/20 focus:border-[var(--primary)] rounded-xl outline-none transition-all [color-scheme:light_dark]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--ink-1)] mb-1.5">
                Mô tả ngắn
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Nhập mô tả cho tài liệu..."
                className="w-full px-3.5 py-2.5 text-sm !bg-[var(--bg-surface-2)] focus:!bg-[var(--bg-surface)] !text-[var(--ink-1)] placeholder:text-[var(--ink-3)] border border-[var(--ink-1)]/20 focus:border-[var(--primary)] rounded-xl outline-none transition-all resize-none [color-scheme:light_dark]"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 pt-3 border-t border-[var(--ink-1)]/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs w-full sm:w-auto flex justify-between sm:block">
            <span className="text-[var(--ink-2)]">Tổng dung lượng: </span>
            <span className="font-bold text-[var(--primary)]">
              {totalSizeMB.toFixed(2)} MB
            </span>
            <span className="text-[var(--ink-3)]"> / 500MB</span>
          </div>

          <div className="grid grid-cols-2 sm:flex gap-2.5 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 text-xs font-bold text-[var(--ink-1)] bg-[var(--bg-surface-2)] hover:opacity-80 border border-[var(--ink-1)]/15 rounded-xl transition-all disabled:opacity-50"
            >
              Hủy bỏ
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={
                isSubmitting || selectedFiles.length === 0 || !selectedFolder
              }
              className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] border border-[var(--ink-1)]/20 rounded-xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}
              <span>{isSubmitting ? "Đang tải lên..." : "Tải lên"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};
