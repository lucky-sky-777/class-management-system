import React, { useState, useRef } from "react";
import { CloudUpload, Trash2, File as FileIcon } from "lucide-react";
import { Button, FormField, Modal, Select } from "@shared/components/ui";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import type { FolderItem } from "@features/document/types";

const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024; // 100 MB
const MAX_TOTAL_SIZE_BYTES = 500 * 1024 * 1024; // 500 MB
const ACCEPTED_EXTENSIONS = new Set([
  "doc",
  "docx",
  "pdf",
  "pptx",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "txt",
]);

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

function getFileKey(file: File): string {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

export const UploadDocumentModal: React.FC<UploadDocumentModalProps> = ({
  isOpen,
  onClose,
  folders = [],
  defaultFolderId,
  onUpload,
}) => {
  if (!isOpen) return null;
  return (
    <UploadDocumentModalContent
      key={String(defaultFolderId ?? "root")}
      isOpen={isOpen}
      onClose={onClose}
      folders={folders}
      defaultFolderId={defaultFolderId}
      onUpload={onUpload}
    />
  );
};

const UploadDocumentModalContent: React.FC<UploadDocumentModalProps> = ({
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
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const appendFiles = (incoming: File[]) => {
    if (incoming.length === 0) return;

    const valid: File[] = [];
    let currentTotal = selectedFiles.reduce((sum, f) => sum + f.size, 0);
    const existingKeys = new Set(selectedFiles.map(getFileKey));

    for (const file of incoming) {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (!ACCEPTED_EXTENSIONS.has(ext)) {
        showToast(`Định dạng tệp “${file.name}” không được hỗ trợ.`, ToastType.WARNING);
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        showToast(`Tệp “${file.name}” vượt quá giới hạn 100 MB.`, ToastType.WARNING);
        continue;
      }
      if (existingKeys.has(getFileKey(file))) continue;
      if (currentTotal + file.size > MAX_TOTAL_SIZE_BYTES) {
        showToast("Tổng dung lượng vượt quá giới hạn 500 MB.", ToastType.WARNING);
        break;
      }
      existingKeys.add(getFileKey(file));
      currentTotal += file.size;
      valid.push(file);
    }

    if (valid.length > 0) {
      setSelectedFiles((prev) => [...prev, ...valid]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      appendFiles(Array.from(e.target.files));
      e.target.value = "";
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (isSubmitting) return;
    appendFiles(Array.from(e.dataTransfer.files));
  };

  const removeFile = (fileKey: string) => {
    setSelectedFiles((prev) => prev.filter((f) => getFileKey(f) !== fileKey));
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
      await onUpload?.(selectedFolder, selectedFiles, "");
      showToast(
        `Đã tải lên ${selectedFiles.length} tài liệu thành công.`,
        ToastType.SUCCESS,
      );
      setSelectedFiles([]);
      onClose();
    } catch {
      showToast("Có lỗi xảy ra khi tải lên tài liệu. Vui lòng thử lại.", ToastType.ERROR);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? () => {} : onClose}
      closeOnBackdrop={!isSubmitting}
      size="md"
      mobileSheet
      title="Tải lên tài liệu"
      subtitle="Hỗ trợ doc, docx, pdf, pptx, txt, png, jpg, webp"
      footer={
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-[var(--ink-2)] tabular-nums">
            Tổng dung lượng:{" "}
            <strong className="text-[var(--primary)]">
              {totalSizeMB.toFixed(2)} MB
            </strong>{" "}
            <span className="text-[var(--ink-3)]">/ 500 MB</span>
          </p>
          <div className="flex items-center justify-end gap-2">
            <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
              Hủy
            </Button>
            <Button
              variant="primary"
              onClick={handleSubmit}
              isLoading={isSubmitting}
              loadingText="Đang tải lên…"
              disabled={selectedFiles.length === 0 || !selectedFolder}
            >
              Tải lên
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={[
            "rounded-[var(--r-xl)] border-2 border-dashed p-6 flex flex-col items-center justify-center text-center transition-[background-color,border-color] duration-150",
            isDragging
              ? "border-[var(--primary)] bg-[var(--primary-fill)]"
              : "border-[var(--rule-md)] bg-[var(--bg-surface-2)]/60 hover:border-[var(--primary)]",
          ].join(" ")}
        >
          <div
            className="w-11 h-11 rounded-full bg-[var(--bg-surface)] text-[var(--primary)] border border-[var(--rule)] flex items-center justify-center mb-3"
            aria-hidden="true"
          >
            <CloudUpload size={20} />
          </div>
          <p className="text-sm font-semibold text-[var(--ink-1)]">
            Kéo thả tệp vào đây
          </p>
          <p className="text-xs text-[var(--ink-3)] mt-1 mb-3">
            Tối đa 100 MB/tệp, tổng cộng 500 MB
          </p>
          <Button
            variant="outline"
            size="sm"
            disabled={isSubmitting}
            onClick={() => fileInputRef.current?.click()}
          >
            Chọn tệp từ thiết bị
          </Button>
          <input
            type="file"
            multiple
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".doc,.docx,.pdf,.pptx,.png,.jpg,.jpeg,.webp,.txt"
          />
        </div>

        {selectedFiles.length > 0 && (
          <ul className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
            {selectedFiles.map((file) => {
              const key = getFileKey(file);
              return (
                <li
                  key={key}
                  className="flex items-center justify-between gap-3 p-2.5 border border-[var(--rule)] rounded-[var(--r-lg)] bg-[var(--bg-surface-2)]/60"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div
                      className="w-8 h-8 rounded-[var(--r-sm)] bg-[var(--bg-surface)] border border-[var(--rule)] text-[var(--primary)] flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <FileIcon size={15} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[var(--ink-1)] truncate">
                        {file.name}
                      </p>
                      <p className="text-[11px] text-[var(--ink-3)] tabular-nums">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFile(key)}
                    disabled={isSubmitting}
                    aria-label={`Xóa tệp ${file.name}`}
                    className="p-1.5 rounded-[var(--r-sm)] text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-[background-color,color] duration-140 disabled:opacity-50 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <FormField label="Thư mục lưu trữ" required>
          {(fieldProps) => (
            <Select
              {...fieldProps}
              value={selectedFolder}
              onChange={(e) => setSelectedFolder(e.target.value)}
            >
              <option value="">— Chọn thư mục —</option>
              {folders.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.name}
                </option>
              ))}
            </Select>
          )}
        </FormField>
      </div>
    </Modal>
  );
};
