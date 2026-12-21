import React, { useState } from "react";
import { Modal } from "@shared/components/ui/Modal";
import { Button } from "@shared/components/ui/Button";
import { Input } from "@shared/components/ui/Input";

interface CreateFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (folderName: string) => void;
}

const CreateFolderForm: React.FC<Omit<CreateFolderModalProps, "isOpen">> = ({
  onClose,
  onSubmit,
}) => {
  const [folderName, setFolderName] = useState("");

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!folderName.trim()) return;
    onSubmit(folderName.trim());
    onClose();
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="sm"
      title="Tạo thư mục mới"
      description="Phân loại và sắp xếp tài liệu trong lớp"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Hủy bỏ
          </Button>
          <Button
            variant="accent"
            size="sm"
            onClick={() => handleSubmit()}
            disabled={!folderName.trim()}
          >
            Tạo mới
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <Input
          label="Tên thư mục *"
          value={folderName}
          onChange={(e) => setFolderName(e.target.value)}
          placeholder="VD: Bài giảng chương 1…"
          autoFocus
        />
      </form>
    </Modal>
  );
};

export const CreateFolderModal: React.FC<CreateFolderModalProps> = ({
  isOpen,
  ...rest
}) => {
  if (!isOpen) return null;
  return <CreateFolderForm {...rest} />;
};
