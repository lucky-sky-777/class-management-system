import React, { useState, useRef } from "react";
import { Icons } from "@shared/components/icons";
import { cn } from "@/lib/cn";
import { Button, FormField, Modal, Select } from "@shared/components/ui";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import type { FolderItem } from "@features/document/types";

const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024;
const MAX_TOTAL_SIZE_BYTES = 500 * 1024 * 1024;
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
  ) => Promise<File[]>;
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
      if (!onUpload) return;
      const failed = await onUpload(selectedFolder, selectedFiles, "");
      if (failed.length) {
        setSelectedFiles(failed);
        showToast(
          `Đã tiếp nhận ${selectedFiles.length - failed.length}/${selectedFiles.length} tệp. Hãy gửi lại các tệp còn trong danh sách.`,
          ToastType.WARNING,
        );
        return;
      }
      showToast(
        `Đã tiếp nhận ${selectedFiles.length} tài liệu để xử lý.`,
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
      subtitle="Hỗ trợ doc, docx, pdf, pptx, txt, png, jpg, webp."
      footer={
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs tabular-nums text-ink-2">
            Tổng dung lượng:{" "}
            <strong className="font-semibold text-ink">
              {totalSizeMB.toFixed(2)} MB
            </strong>{" "}
            / 500 MB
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
          className={cn(
            "flex flex-col items-center justify-center rounded-ui-card border border-dashed p-6 text-center transition-colors",
            isDragging
              ? "border-accent-strong bg-accent/[0.1]"
              : "border-hairline-strong bg-canvas-subtle",
          )}
        >
          <div className="mb-3 grid size-11 place-items-center rounded-ui-card border border-hairline bg-surface text-ink-2">
            <Icons.Upload size={20} />
          </div>
          <p className="text-sm font-semibold text-ink">Kéo thả tệp vào đây</p>
          <p className="mt-1 mb-3 text-xs text-ink-2">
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
          <ul className="custom-scrollbar max-h-48 space-y-1.5 overflow-y-auto">
            {selectedFiles.map((file) => {
              const key = getFileKey(file);
              return (
                <li
                  key={key}
                  className="flex items-center justify-between gap-3 rounded-ui-control border border-hairline bg-canvas-subtle px-3 py-2"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <Icons.Document size={16} className="shrink-0 text-ink-3" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-ink">
                        {file.name}
                      </p>
                      <p className="text-[11px] tabular-nums text-ink-2">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFile(key)}
                    disabled={isSubmitting}
                    aria-label={`Xóa tệp ${file.name}`}
                    className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink-3 hover:bg-danger/[0.12] hover:text-danger-text disabled:opacity-40"
                  >
                    <Icons.Trash size={15} />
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
