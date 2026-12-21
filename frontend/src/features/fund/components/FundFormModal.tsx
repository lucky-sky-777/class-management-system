import React, { useState } from "react";
import { ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { Modal } from "@shared/components/ui/Modal";
import { Button } from "@shared/components/ui/Button";
import { Input, Textarea } from "@shared/components/ui/Input";
import type { CreateFundRequestDto } from "../types";

interface FundFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateFundRequestDto) => Promise<boolean>;
  defaultType?: "INCOME" | "EXPENSE";
}

const FundFormContent: React.FC<Omit<FundFormModalProps, "isOpen">> = ({
  onClose,
  onSubmit,
  defaultType = "INCOME",
}) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [type, setType] = useState<"INCOME" | "EXPENSE">(defaultType);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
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
      onClose();
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Thêm giao dịch mới"
      footer={
        <>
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
            disabled={isSubmitting || !title || !amount}
            isLoading={isSubmitting}
          >
            {isSubmitting ? "Đang xử lý…" : "Lưu giao dịch"}
          </Button>
        </>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div
          role="radiogroup"
          aria-label="Loại giao dịch"
          className="grid grid-cols-2 gap-1 p-1 bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-full"
        >
          <button
            type="button"
            role="radio"
            aria-checked={type === "INCOME"}
            onClick={() => setType("INCOME")}
            className={`flex items-center justify-center gap-1.5 h-8 rounded-full text-[13px] font-medium transition-colors ${
              type === "INCOME"
                ? "bg-[var(--bg-surface)] text-[var(--green-text)] shadow-[var(--shadow-xs)]"
                : "text-[var(--ink-2)] hover:text-[var(--ink-1)]"
            }`}
          >
            <ArrowDownCircle size={15} aria-hidden="true" />
            Khoản thu
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={type === "EXPENSE"}
            onClick={() => setType("EXPENSE")}
            className={`flex items-center justify-center gap-1.5 h-8 rounded-full text-[13px] font-medium transition-colors ${
              type === "EXPENSE"
                ? "bg-[var(--bg-surface)] text-[var(--red-text)] shadow-[var(--shadow-xs)]"
                : "text-[var(--ink-2)] hover:text-[var(--ink-1)]"
            }`}
          >
            <ArrowUpCircle size={15} aria-hidden="true" />
            Khoản chi
          </button>
        </div>

        <Input
          label="Tiêu đề giao dịch *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="VD: Thu quỹ tháng 5, Mua phấn viết…"
          required
          disabled={isSubmitting}
        />

        <Input
          label="Số tiền (VNĐ) *"
          helper="Tối thiểu 1.000đ"
          type="number"
          value={amount}
          onChange={(e) =>
            setAmount(e.target.value ? Number(e.target.value) : "")
          }
          placeholder="Nhập số tiền…"
          min="1000"
          required
          disabled={isSubmitting}
          className="tabular-nums"
        />

        <Textarea
          label="Mô tả chi tiết"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ghi chú thêm về khoản thu/chi (không bắt buộc)…"
          disabled={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export const FundFormModal: React.FC<FundFormModalProps> = ({
  isOpen,
  defaultType = "INCOME",
  ...rest
}) => {
  if (!isOpen) return null;
  return (
    <FundFormContent
      key={defaultType}
      defaultType={defaultType}
      {...rest}
    />
  );
};
