import React, { useState } from "react";
import { Modal } from "@shared/components/ui/Modal";
import { Button } from "@shared/components/Button";
import { CircleDollarSign, ArrowUpCircle, ArrowDownCircle } from "lucide-react";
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
  const [prevOpen, setPrevOpen] = useState(isOpen);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen);
    if (isOpen) {
      setType(defaultType);
    }
  }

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
      size="md"
      title={
        <span className="flex items-center gap-2">
          <CircleDollarSign
            className="w-5 h-5 text-[var(--primary)]"
            aria-hidden="true"
          />
          <span>Thêm giao dịch mới</span>
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2 p-1 bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-lg)]">
          <button
            type="button"
            onClick={() => setType("INCOME")}
            aria-pressed={type === "INCOME"}
            className={`flex items-center justify-center gap-2 py-2 rounded-[var(--r-md)] text-sm font-semibold transition-colors ${
              type === "INCOME"
                ? "bg-[var(--bg-surface)] text-[var(--green-text)] shadow-[var(--shadow-xs)]"
                : "text-[var(--ink-2)] hover:text-[var(--ink-1)]"
            }`}
          >
            <ArrowDownCircle className="w-4 h-4" aria-hidden="true" />
            Khoản thu
          </button>
          <button
            type="button"
            onClick={() => setType("EXPENSE")}
            aria-pressed={type === "EXPENSE"}
            className={`flex items-center justify-center gap-2 py-2 rounded-[var(--r-md)] text-sm font-semibold transition-colors ${
              type === "EXPENSE"
                ? "bg-[var(--bg-surface)] text-[var(--primary-text)] shadow-[var(--shadow-xs)]"
                : "text-[var(--ink-2)] hover:text-[var(--ink-1)]"
            }`}
          >
            <ArrowUpCircle className="w-4 h-4" aria-hidden="true" />
            Khoản chi
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="fund-title" className="input-label">
            Tiêu đề giao dịch *
          </label>
          <div className="input-field">
            <input
              id="fund-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Thu quỹ tháng 5, Mua phấn viết…"
              required
              disabled={isSubmitting}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="fund-amount" className="input-label">
            Số tiền (VNĐ) *
          </label>
          <div className="input-field">
            <input
              id="fund-amount"
              type="number"
              value={amount}
              onChange={(e) =>
                setAmount(e.target.value ? Number(e.target.value) : "")
              }
              placeholder="Nhập số tiền…"
              min="1000"
              className="font-mono"
              required
              disabled={isSubmitting}
            />
          </div>
          <span className="input-helper">Tối thiểu 1.000đ</span>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="fund-desc" className="input-label">
            Mô tả chi tiết
          </label>
          <div className="input-field">
            <textarea
              id="fund-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ghi chú thêm về khoản thu/chi này (không bắt buộc)…"
              disabled={isSubmitting}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            disabled={!title || !amount}
          >
            {isSubmitting ? "Đang xử lý…" : "Lưu giao dịch"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
