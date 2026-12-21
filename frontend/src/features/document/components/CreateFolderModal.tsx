import React, { useState } from "react";
import { Modal } from "@shared/components/ui/Modal";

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (folderName.trim()) {
      onSubmit(folderName.trim());
      setFolderName("");
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tạo thư mục mới"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="btn-ui btn-ui-secondary"
          >
            Hủy
          </button>
          <button
            type="submit"
            form="create-folder-form"
            disabled={!folderName.trim()}
            className="btn-ui btn-ui-primary"
          >
            Tạo thư mục
          </button>
        </>
      }
    >
      <form id="create-folder-form" onSubmit={handleSubmit} className="space-y-3">
        <p className="text-[13px] text-[var(--ink-2)] -mt-1">
          Phân loại và sắp xếp tài liệu trong nhóm học.
        </p>
        <div>
          <label htmlFor="create-folder-name" className="label-ui">
            Tên thư mục <span className="text-[var(--red-text)]">*</span>
          </label>
          <input
            id="create-folder-name"
            type="text"
            autoFocus
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            placeholder="Ví dụ: Bài giảng chương 1"
            className="input-ui"
          />
        </div>
      </form>
    </Modal>
  );
};
