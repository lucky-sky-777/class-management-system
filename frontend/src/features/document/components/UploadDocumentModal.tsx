import React, { useState, useRef, useEffect } from "react";
import { Button, Icons, Select, UIInput } from "@/components/lg";
import { Modal } from "@shared/components/ui/Modal";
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
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSelectedFolder(defaultFolderId ? String(defaultFolderId) : "");
  }, [defaultFolderId, isOpen]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setSelectedFiles((prev) => [...prev, ...filesArray]);
    }
  };

  const removeFile = (indexToRemove: number) => {
    setSelectedFiles((prev) => prev.filter((_, index) => index !== indexToRemove));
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
      showToast("Có lỗi xảy ra khi tải lên tài liệu. Vui lòng thử lại.", ToastType.ERROR);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isSubmitting && onClose()}
      title="Tải lên tài liệu"
      footer={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-ui-subhead tabular-nums text-ink-2">
            Tổng dung lượng:{" "}
            <span className="font-medium text-ink">{totalSizeMB.toFixed(2)} MB</span> / 500 MB
          </p>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="ui"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="accent"
              size="ui"
              onClick={handleSubmit}
              disabled={isSubmitting || selectedFiles.length === 0 || !selectedFolder}
            >
              {isSubmitting ? "Đang tải lên..." : "Tải lên"}
            </Button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center justify-center rounded-ui-card border border-dashed border-hairline-strong bg-surface-2/60 p-6 text-center transition-colors hover:bg-surface-2"
        >
          <div className="mb-2 grid size-10 place-items-center rounded-pill border border-hairline bg-surface text-ink-2">
            <Icons.Upload size={20} />
          </div>
          <p className="text-ui-headline text-ink">Chọn tệp để tải lên</p>
          <p className="mt-0.5 text-ui-subhead text-ink-2">
            Hỗ trợ doc, docx, pdf, pptx, txt, png, jpg, webp · tối đa 100 MB/tệp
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

        {selectedFiles.length > 0 && (
          <div className="divide-y divide-hairline overflow-hidden rounded-ui-card border border-hairline bg-surface-2/50">
            {selectedFiles.map((file, index) => (
              <div key={index} className="flex items-center justify-between gap-3 px-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="grid size-8 shrink-0 place-items-center rounded-ui-control bg-surface text-ink-2">
                    <Icons.Document size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-ui-callout font-medium text-ink">{file.name}</p>
                    <p className="text-ui-caption tabular-nums text-ink-2">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon-ui"
                  disabled={isSubmitting}
                  onClick={() => removeFile(index)}
                  aria-label="Xóa tệp"
                  className="text-ink-2 hover:text-danger-text"
                >
                  <Icons.Trash size={16} />
                </Button>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="upload-folder" className="text-ui-subhead text-ink-2">
            Chọn thư mục
          </label>
          <Select
            id="upload-folder"
            value={selectedFolder}
            onChange={(e) => setSelectedFolder(e.target.value)}
          >
            <option value="">-- Chọn thư mục --</option>
            {folders?.map((folder) => (
              <option key={folder.id} value={folder.id}>
                {folder.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="upload-tags" className="text-ui-subhead text-ink-2">
            Từ khóa (Tags)
          </label>
          <UIInput
            id="upload-tags"
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="VD: NCKH, QNU, KTPM..."
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="upload-desc" className="text-ui-subhead text-ink-2">
            Mô tả ngắn
          </label>
          <textarea
            id="upload-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Nhập mô tả cho tài liệu..."
            className="w-full resize-none rounded-ui-control border border-transparent bg-ink/[0.05] px-3 py-2 text-ui-body text-ink outline-none placeholder:text-ink-3 focus:border-accent-strong focus:bg-surface focus:ring-2 focus:ring-accent/20"
          />
        </div>
      </div>
    </Modal>
  );
};
