import React, { useState } from "react";
import { Button, SegmentedControl, UIInput } from "@/components/lg";
import { Modal } from "@shared/components/ui/Modal";
import type { CreateFundRequestDto } from "../types";

interface FundFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateFundRequestDto) => Promise<boolean>;
  defaultType?: "INCOME" | "EXPENSE";
}

export const FundFormModal: React.FC<FundFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  defaultType = "INCOME",
}) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [type, setType] = useState<"INCOME" | "EXPENSE">(defaultType);
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setType(defaultType);
    }
  }, [isOpen, defaultType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount) return;

    setIsSubmitting(true);
    const success = await onSubmit({
      title,
      description,
      amount: Number(amount),
      type,
    });
    setIsSubmitting(false);

    if (success) {
      setTitle("");
      setDescription("");
      setAmount("");
      setType(defaultType);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Thêm giao dịch mới"
      footer={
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
            type="submit"
            form="fund-form"
            variant="accent"
            size="ui"
            disabled={isSubmitting || !title || !amount}
          >
            {isSubmitting ? "Đang xử lý..." : "Lưu giao dịch"}
          </Button>
        </div>
      }
    >
      <form id="fund-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <SegmentedControl
          aria-label="Loại giao dịch"
          size="sm"
          block
          options={[
            { value: "INCOME", label: "Khoản thu" },
            { value: "EXPENSE", label: "Khoản chi" },
          ]}
          value={type}
          onChange={(val) => setType(val as "INCOME" | "EXPENSE")}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="fund-title" className="text-ui-subhead text-ink-2">
            Tiêu đề giao dịch
          </label>
          <UIInput
            id="fund-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ví dụ: Thu quỹ tháng 5, Mua phấn viết..."
            required
            disabled={isSubmitting}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="fund-amount" className="text-ui-subhead text-ink-2">
            Số tiền (VNĐ)
          </label>
          <UIInput
            id="fund-amount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value ? Number(e.target.value) : "")}
            placeholder="Nhập số tiền..."
            min="1000"
            required
            disabled={isSubmitting}
          />
          <p className="text-ui-caption text-ink-2">Tối thiểu 1.000đ</p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="fund-desc" className="text-ui-subhead text-ink-2">
            Mô tả chi tiết
          </label>
          <textarea
            id="fund-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ghi chú thêm về khoản thu/chi này (không bắt buộc)..."
            disabled={isSubmitting}
            className="w-full resize-none rounded-ui-control border border-transparent bg-ink/[0.05] px-3 py-2 text-ui-body text-ink outline-none placeholder:text-ink-3 focus:border-accent-strong focus:bg-surface focus:ring-2 focus:ring-accent/20"
          />
        </div>
      </form>
    </Modal>
  );
};
