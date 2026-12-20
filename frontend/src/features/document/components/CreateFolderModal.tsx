import React, { useState } from "react";
import { Button, UIInput } from "@/components/lg";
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
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" size="ui" onClick={onClose}>
            Hủy
          </Button>
          <Button
            type="submit"
            form="create-folder-form"
            variant="accent"
            size="ui"
            disabled={!folderName.trim()}
          >
            Tạo mới
          </Button>
        </div>
      }
    >
      <form id="create-folder-form" onSubmit={handleSubmit} className="flex flex-col gap-3">
        <p className="text-ui-callout text-ink-2">
          Phân loại và sắp xếp tài liệu học tập trong lớp.
        </p>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="folder-name-input" className="text-ui-subhead text-ink-2">
            Tên thư mục
          </label>
          <UIInput
            id="folder-name-input"
            type="text"
            autoFocus
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            placeholder="VD: Bài giảng chương 1..."
          />
        </div>
      </form>
    </Modal>
  );
};
