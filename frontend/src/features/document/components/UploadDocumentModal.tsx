import React, { useState, useRef, useEffect } from "react";
import { CloudUpload, Trash2, File as FileIcon, ChevronDown } from "lucide-react";
import type { FolderItem } from "@features/document/types";
import { Modal } from "@shared/components/ui/Modal";
import { Button } from "@shared/components/Button";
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
  const showToast = useToastStore((state) => state.showToast);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<string>(
    defaultFolderId ? String(defaultFolderId) : "",
  );
  const [prevSyncKey, setPrevSyncKey] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const syncKey = `${isOpen}-${defaultFolderId ?? ""}`;
  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    if (isOpen && defaultFolderId) {
      setSelectedFolder(String(defaultFolderId));
    }
  }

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      showToast(
        "Có lỗi xảy ra khi tải lên tài liệu. Vui lòng thử lại.",
        ToastType.ERROR,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tải lên tài liệu"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-[var(--primary-border)] bg-[var(--primary-fill)] rounded-[var(--r-xl)] p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-[var(--primary)] transition-colors active:scale-[0.99]"
        >
          <div
            className="bg-[var(--bg-surface)] p-3 rounded-full shadow-[var(--shadow-xs)] mb-2.5 text-[var(--primary)]"
            aria-hidden="true"
          >
            <CloudUpload size={24} />
          </div>
          <p className="text-sm text-[var(--ink-1)] font-semibold">
            Chạm để chọn tệp hoặc kéo thả vào đây
          </p>
          <p className="text-xs text-[var(--ink-3)] mt-1">
            Hỗ trợ: doc, docx, pdf, pptx, png, jpg, webp · Tối đa 100 MB/tệp
          </p>
          <input
            type="file"
            multiple
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".doc,.docx,.pdf,.pptx,.png,.jpg,.jpeg,.webp"
          />
        </button>

        {selectedFiles.length > 0 && (
          <div className="flex flex-col gap-2">
            {selectedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-3 p-3 border border-[var(--rule)] rounded-[var(--r-lg)] bg-[var(--bg-surface-2)]"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="bg-[var(--bg-surface)] border border-[var(--rule)] p-2 rounded-[var(--r-md)] text-[var(--ink-3)] shrink-0">
                    <FileIcon size={16} />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-sm font-medium text-[var(--ink-1)] truncate">
                      {file.name}
                    </span>
                    <span className="text-xs text-[var(--ink-3)] tabular-nums">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  disabled={isSubmitting}
                  aria-label={`Xóa tệp ${file.name}`}
                  className="text-[var(--ink-3)] hover:text-[var(--red-text)] p-2 rounded-[var(--r-md)] transition-colors shrink-0"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="upload-folder-select" className="input-label">
              Chọn thư mục *
            </label>
            <div className="input-field relative">
              <select
                id="upload-folder-select"
                value={selectedFolder}
                onChange={(e) => setSelectedFolder(e.target.value)}
                className="appearance-none cursor-pointer pr-6"
              >
                <option value="">-- Chọn thư mục --</option>
                {folders?.map((folder) => (
                  <option key={folder.id} value={folder.id}>
                    {folder.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={15}
                className="text-[var(--ink-3)] pointer-events-none shrink-0"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="upload-tags" className="input-label">
              Từ khóa (Tags)
            </label>
            <div className="input-field">
              <input
                id="upload-tags"
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="VD: NCKH, KTPM…"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="upload-desc" className="input-label">
              Mô tả ngắn
            </label>
            <div className="input-field">
              <textarea
                id="upload-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Nhập mô tả cho tài liệu…"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[var(--rule)]">
          <p className="text-xs text-[var(--ink-3)] tabular-nums">
            Tổng dung lượng:{" "}
            <strong className="text-[var(--primary-text)]">
              {totalSizeMB.toFixed(2)} MB
            </strong>{" "}
            / 500 MB
          </p>

          <div className="flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmitting}
              disabled={selectedFiles.length === 0 || !selectedFolder}
            >
              {isSubmitting ? "Đang tải lên…" : "Tải lên"}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
