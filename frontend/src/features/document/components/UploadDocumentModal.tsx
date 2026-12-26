import React, { useState, useRef } from "react";
import { Icons } from "@shared/components/icons";
import { cn } from "@/lib/cn";
import { Badge, Button as RetryButton } from "@/components/lg";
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
  "ppt",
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
  const [queue, setQueue] = useState<{ file: File; failed: boolean }[]>([]);
  const selectedFiles = queue.map(({ file }) => file);
  const allFailed = queue.length > 0 && queue.every(({ failed }) => failed);
  const [selectedFolder, setSelectedFolder] = useState<string>(
    defaultFolderId ? String(defaultFolderId) : "",
  );
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState<File | "all" | null>(null);
  const isSubmitting = submitting !== null;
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
      if (selectedFiles.length + valid.length >= 20) {
        showToast("Mỗi lần chỉ được tải lên tối đa 20 tệp.", ToastType.WARNING);
        break;
      }
      if (currentTotal + file.size > MAX_TOTAL_SIZE_BYTES) {
        showToast("Tổng dung lượng vượt quá giới hạn 500 MB.", ToastType.WARNING);
        break;
      }
      existingKeys.add(getFileKey(file));
      currentTotal += file.size;
      valid.push(file);
    }

    if (valid.length > 0) {
      setQueue((prev) => [...prev, ...valid.map((file) => ({ file, failed: false }))]);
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

  const removeFile = (file: File) => {
    setQueue((prev) => prev.filter((item) => item.file !== file));
  };

  const totalSizeMB =
    selectedFiles.reduce((acc, file) => acc + file.size, 0) / (1024 * 1024);

  const handleSubmit = async (retryFile?: File) => {
    if (isSubmitting || !onUpload) return;
    if (selectedFiles.length === 0) {
      showToast("Vui lòng chọn ít nhất một tệp để tải lên.", ToastType.WARNING);
      return;
    }
    if (!selectedFolder) {
      showToast("Vui lòng chọn thư mục chứa tài liệu.", ToastType.WARNING);
      return;
    }

    const files = retryFile ? [retryFile] : selectedFiles;
    setSubmitting(retryFile ?? "all");
    try {
      const failed = await onUpload(selectedFolder, files, "");
      const remaining = retryFile
        ? queue.filter(({ file }) => file !== retryFile || failed.length > 0)
        : failed.map((file) => ({ file, failed: true }));
      setQueue(remaining);
      if (failed.length) {
        showToast(`Không tải lên được ${failed.length}/${files.length} tệp.`, ToastType.WARNING);
      } else {
        showToast(`Đã tiếp nhận ${files.length} tài liệu để xử lý.`, ToastType.SUCCESS);
        if (remaining.length === 0) onClose();
      }
    } catch {
      if (!retryFile) setQueue(files.map((file) => ({ file, failed: true })));
      showToast("Có lỗi xảy ra khi tải lên tài liệu. Vui lòng thử lại.", ToastType.ERROR);
    } finally {
      setSubmitting(null);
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
          <p className="text-ui-caption tabular-nums text-ink-2">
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
              onClick={() => handleSubmit()}
              isLoading={submitting === "all"}
              loadingText="Đang tải lên…"
              disabled={isSubmitting || selectedFiles.length === 0 || !selectedFolder}
            >
              {allFailed && queue.length > 1 ? "Thử lại tất cả" : "Tải lên"}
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
          <p className="text-ui-body font-semibold text-ink">Kéo thả tệp vào đây</p>
          <p className="mt-1 mb-3 text-ui-caption text-ink-2">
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
            accept=".doc,.docx,.pdf,.ppt,.pptx,.png,.jpg,.jpeg,.webp,.txt"
          />
        </div>

        {selectedFiles.length > 0 && (
          <ul className="custom-scrollbar max-h-48 space-y-1.5 overflow-y-auto">
            {queue.map(({ file, failed }) => {
              const key = getFileKey(file);
              return (
                <li
                  key={key}
                  className="flex items-center justify-between gap-3 rounded-ui-control border border-hairline bg-canvas-subtle px-3 py-2"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <Icons.Document size={16} className="shrink-0 text-ink-3" />
                    <div className="min-w-0 flex-1">
                      <p title={file.name} className="truncate text-ui-callout font-medium text-ink">
                        {file.name}
                      </p>
                      {failed ? (
                        <Badge tone="danger">Tải lên thất bại</Badge>
                      ) : (
                        <p className="text-ui-caption tabular-nums text-ink-2">
                          {(file.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      )}
                    </div>
                  </div>

                  {failed && (
                    <RetryButton
                      type="button"
                      size="xs"
                      className="min-h-9"
                      variant="secondary"
                      disabled={isSubmitting || !selectedFolder}
                      aria-label={`Thử lại ${file.name}`}
                      onClick={() => handleSubmit(file)}
                    >
                      {submitting === file ? "Đang gửi…" : "Thử lại"}
                    </RetryButton>
                  )}
                  <button
                    type="button"
                    onClick={() => removeFile(file)}
                    disabled={isSubmitting}
                    aria-label={`Xóa tệp ${file.name}`}
                    className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-ui-control text-ink-3 hover:bg-danger/[0.12] hover:text-danger-text disabled:opacity-40"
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
              disabled={isSubmitting}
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
