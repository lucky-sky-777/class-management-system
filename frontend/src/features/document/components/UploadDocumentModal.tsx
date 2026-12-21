import React, { useState, useRef } from "react";
import { CloudUpload, Trash2, File as FileIcon, Loader2 } from "lucide-react";
import { Modal } from "@shared/components/ui/Modal";
import { Button } from "@shared/components/ui/Button";
import { Input, Textarea } from "@shared/components/ui/Input";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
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

const UploadDocumentForm: React.FC<Omit<UploadDocumentModalProps, "isOpen">> = ({
  onClose,
  folders = [],
  defaultFolderId,
  onUpload,
}) => {
  const showToast = useToastStore((s) => s.showToast);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<string>(
    defaultFolderId ? String(defaultFolderId) : "",
  );
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
      e.target.value = "";
    }
  };

  const removeFile = (indexToRemove: number) => {
    setSelectedFiles((prev) =>
      prev.filter((_, index) => index !== indexToRemove),
    );
  };

  const totalSizeMB =
    selectedFiles.reduce((acc, file) => acc + file.size, 0) / (1024 * 1024);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (selectedFiles.length === 0) {
      showToast("Vui lòng chọn ít nhất một tệp để tải lên.", ToastType.ERROR);
      return;
    }
    if (!selectedFolder) {
      showToast("Vui lòng chọn thư mục chứa tài liệu.", ToastType.ERROR);
      return;
    }

    try {
      setIsSubmitting(true);
      if (onUpload) {
        await onUpload(selectedFolder, selectedFiles, description);
      }
      onClose();
    } catch {
      showToast("Có lỗi xảy ra khi tải lên tài liệu. Vui lòng thử lại.", ToastType.ERROR);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen
      onClose={() => !isSubmitting && onClose()}
      title="Tải lên tài liệu"
      description="Hỗ trợ doc, docx, pdf, pptx, txt, png, jpg, webp"
      footer={
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 w-full">
          <p className="text-xs text-[var(--ink-3)] tabular-nums">
            Tổng dung lượng:{" "}
            <span className="font-medium text-[var(--ink-1)]">
              {totalSizeMB.toFixed(2)} MB
            </span>{" "}
            / 500 MB
          </p>
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Hủy bỏ
            </Button>
            <Button
              variant="accent"
              size="sm"
              onClick={() => void handleSubmit()}
              disabled={
                isSubmitting || selectedFiles.length === 0 || !selectedFolder
              }
              isLoading={isSubmitting}
            >
              {isSubmitting ? (
                <Loader2 size={14} className="animate-spin" aria-hidden="true" />
              ) : null}
              <span>{isSubmitting ? "Đang tải lên…" : "Tải lên"}</span>
            </Button>
          </div>
        </div>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full border border-dashed border-[var(--rule-md)] hover:border-[var(--primary-text)] bg-[var(--bg-surface-2)]/70 hover:bg-[var(--primary-fill)]/50 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors"
        >
          <div className="w-10 h-10 rounded-full bg-[var(--bg-surface)] text-[var(--ink-2)] border border-[var(--rule)] flex items-center justify-center mb-2.5">
            <CloudUpload size={20} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <span className="text-sm font-medium text-[var(--ink-1)]">
            Chọn tệp từ thiết bị
          </span>
          <span className="text-xs text-[var(--ink-3)] mt-1 tabular-nums">
            Tối đa 100 MB/tệp, tổng dung lượng 500 MB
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
          <ul className="flex flex-col gap-2">
            {selectedFiles.map((file, index) => (
              <li
                key={`${file.name}-${file.size}-${index}`}
                className="flex items-center justify-between gap-3 p-2.5 px-3 border border-[var(--rule)] rounded-xl bg-[var(--bg-surface-2)]/60"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="bg-[var(--bg-surface)] border border-[var(--rule)] p-2 rounded-lg text-[var(--ink-2)] shrink-0">
                    <FileIcon size={15} aria-hidden="true" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[13px] font-medium text-[var(--ink-1)] truncate">
                      {file.name}
                    </span>
                    <span className="text-[11px] text-[var(--ink-3)] tabular-nums">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  disabled={isSubmitting}
                  aria-label={`Xóa tệp ${file.name}`}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-colors shrink-0"
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="upload-folder-select"
            className="text-[13px] font-medium text-[var(--ink-1)]"
          >
            Chọn thư mục *
          </label>
          <select
            id="upload-folder-select"
            value={selectedFolder}
            onChange={(e) => setSelectedFolder(e.target.value)}
            className="w-full min-h-[40px] px-3 rounded-[10px] bg-[var(--bg-surface)] text-base sm:text-sm text-[var(--ink-1)] border border-[var(--rule-md)] focus:border-[var(--primary-text)] outline-none transition-colors"
          >
            <option value="">-- Chọn thư mục --</option>
            {folders?.map((folder) => (
              <option key={folder.id} value={folder.id}>
                {folder.name}
              </option>
            ))}
          </select>
        </div>

        <Input
          label="Từ khóa (Tags)"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="VD: NCKH, QNU, KTPM…"
        />

        <Textarea
          label="Mô tả ngắn"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Nhập mô tả cho tài liệu…"
        />
      </form>
    </Modal>
  );
};

export const UploadDocumentModal: React.FC<UploadDocumentModalProps> = ({
  isOpen,
  defaultFolderId,
  ...rest
}) => {
  if (!isOpen) return null;
  return (
    <UploadDocumentForm
      key={String(defaultFolderId ?? "none")}
      defaultFolderId={defaultFolderId}
      {...rest}
    />
  );
};
