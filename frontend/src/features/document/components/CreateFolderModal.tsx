import React, { useState } from "react";
import { FolderPlus } from "lucide-react";
import { Modal } from "@shared/components/ui/Modal";
import { Button } from "@shared/components/Button";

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
      size="sm"
      title={
        <span className="flex items-center gap-2">
          <FolderPlus size={18} className="text-[var(--primary)]" aria-hidden="true" />
          Tạo thư mục mới
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="create-folder-name" className="input-label">
            Tên thư mục
          </label>
          <div className="input-field">
            <input
              id="create-folder-name"
              type="text"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="Nhập tên thư mục…"
              required
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" disabled={!folderName.trim()}>
            Tạo mới
          </Button>
        </div>
      </form>
    </Modal>
  );
};
