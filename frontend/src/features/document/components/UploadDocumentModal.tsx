import React, { useState, useRef } from "react";
import { CloudUpload, Trash2, File as FileIcon, Loader2 } from "lucide-react";
import type { FolderItem } from "@features/document/types";
import { Modal } from "@shared/components/ui/Modal";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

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
  return (
    <UploadDocumentForm
      key={`${isOpen ? "open" : "closed"}-${defaultFolderId ?? ""}`}
      isOpen={isOpen}
      onClose={onClose}
      folders={folders}
      defaultFolderId={defaultFolderId}
      onUpload={onUpload}
    />
  );
};

const UploadDocumentForm: React.FC<UploadDocumentModalProps> = ({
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
  const showToast = useToastStore((state) => state.showToast);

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
      showToast("Vui lòng chọn ít nhất một tệp để tải lên.", ToastType.WARNING);
      return;
    }
    if (!selectedFolder) {
      showToast("Vui lòng chọn thư mục chứa tài liệu.", ToastType.WARNING);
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
      showToast("Không thể tải lên tài liệu. Vui lòng thử lại.", ToastType.ERROR);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? () => {} : onClose}
      title="Tải lên tài liệu"
      footer={
        <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-[12px] text-[var(--ink-2)] tabular-nums">
            Tổng dung lượng:{" "}
            <span className="font-semibold text-[var(--ink-1)]">
              {totalSizeMB.toFixed(2)} MB
            </span>{" "}
            / 500 MB
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="btn-ui btn-ui-secondary"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={
                isSubmitting || selectedFiles.length === 0 || !selectedFolder
              }
              className="btn-ui btn-ui-primary"
            >
              {isSubmitting ? (
                <Loader2 size={14} className="animate-spin" aria-hidden="true" />
              ) : null}
              <span>{isSubmitting ? "Đang tải lên..." : "Tải lên"}</span>
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="text-[12px] text-[var(--ink-3)] -mt-1">
          Hỗ trợ doc, docx, pdf, pptx, txt, png, jpg, webp (tối đa 100 MB/tệp).
        </p>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full border border-dashed border-[var(--rule-lg)] bg-[var(--bg-surface-2)]/60 hover:bg-[var(--accent-subtle)] hover:border-[var(--primary-border)] rounded-[var(--r-card)] p-6 flex flex-col items-center justify-center text-center transition-colors"
        >
          <div className="w-10 h-10 rounded-[10px] bg-[var(--bg-surface)] text-[var(--ink-2)] border border-[var(--rule)] flex items-center justify-center mb-2.5">
            <CloudUpload size={20} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <span className="text-[13px] text-[var(--ink-1)] font-medium">
            Chọn tệp từ thiết bị
          </span>
          <span className="text-[12px] text-[var(--ink-3)] mt-0.5">
            Có thể chọn nhiều tệp cùng lúc
          </span>
        </button>
        <input
          type="file"
          multiple
          className="hidden"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".doc,.docx,.pdf,.pptx,.png,.jpg,.jpeg,.webp,.txt"
        />

        {selectedFiles.length > 0 ? (
          <div className="flex flex-col gap-2">
            {selectedFiles.map((file, index) => (
              <div
                key={`${file.name}-${file.size}-${index}`}
                className="flex items-center justify-between gap-2 p-2.5 border border-[var(--rule)] rounded-[var(--r-control)] bg-[var(--bg-surface-2)]/60"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="bg-[var(--bg-surface)] border border-[var(--rule)] p-1.5 rounded-[8px] text-[var(--ink-2)] shrink-0">
                    <FileIcon size={15} strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[var(--ink-1)] truncate">
                      {file.name}
                    </p>
                    <p className="text-[11px] text-[var(--ink-3)] tabular-nums">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  disabled={isSubmitting}
                  aria-label={`Xóa ${file.name}`}
                  className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-colors shrink-0"
                >
                  <Trash2 size={15} strokeWidth={1.75} />
                </button>
              </div>
            ))}
          </div>
        ) : null}

        <div className="space-y-3">
          <div>
            <label htmlFor="upload-folder-select" className="label-ui">
              Thư mục lưu trữ <span className="text-[var(--red-text)]">*</span>
            </label>
            <select
              id="upload-folder-select"
              value={selectedFolder}
              onChange={(e) => setSelectedFolder(e.target.value)}
              className="input-ui"
            >
              <option value="">Chọn thư mục...</option>
              {folders.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="upload-tags" className="label-ui">
              Từ khóa
            </label>
            <input
              id="upload-tags"
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Ví dụ: NCKH, giải tích, chương 1"
              className="input-ui"
            />
          </div>

          <div>
            <label htmlFor="upload-description" className="label-ui">
              Mô tả ngắn
            </label>
            <textarea
              id="upload-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ghi chú nội dung tài liệu..."
              className="input-ui py-2.5 h-auto min-h-[68px] resize-none"
            />
          </div>
        </div>
      </div>
    </Modal>
  );
};
