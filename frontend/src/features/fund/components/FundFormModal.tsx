import React, { useState } from "react";
import { Modal } from "@shared/components/ui/Modal";
import { ArrowUpCircle, ArrowDownCircle } from "lucide-react";
import type { CreateFundRequestDto } from "../types";

interface FundFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateFundRequestDto) => Promise<boolean>;
  defaultType?: "INCOME" | "EXPENSE";
}

const FundFormContent: React.FC<{
  defaultType: "INCOME" | "EXPENSE";
  onClose: () => void;
  onSubmit: (data: CreateFundRequestDto) => Promise<boolean>;
}> = ({ defaultType, onClose, onSubmit }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [type, setType] = useState<"INCOME" | "EXPENSE">(defaultType);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      onClose();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--bg-surface-2)] rounded-[var(--r-control)] border border-[var(--rule)]">
        <button
          type="button"
          onClick={() => setType("INCOME")}
          aria-pressed={type === "INCOME"}
          className={`flex items-center justify-center gap-1.5 py-2 rounded-[7px] text-[13px] font-medium transition-colors ${
            type === "INCOME"
              ? "bg-[var(--bg-surface)] text-[var(--green-text)] shadow-[var(--shadow-xs)]"
              : "text-[var(--ink-2)] hover:text-[var(--ink-1)]"
          }`}
        >
          <ArrowDownCircle size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Khoản thu</span>
        </button>
        <button
          type="button"
          onClick={() => setType("EXPENSE")}
          aria-pressed={type === "EXPENSE"}
          className={`flex items-center justify-center gap-1.5 py-2 rounded-[7px] text-[13px] font-medium transition-colors ${
            type === "EXPENSE"
              ? "bg-[var(--bg-surface)] text-[var(--ink-1)] shadow-[var(--shadow-xs)]"
              : "text-[var(--ink-2)] hover:text-[var(--ink-1)]"
          }`}
        >
          <ArrowUpCircle size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Khoản chi</span>
        </button>
      </div>

      <div className="space-y-3">
        <div>
          <label htmlFor="fund-title" className="label-ui">
            Tiêu đề giao dịch <span className="text-[var(--red-text)]">*</span>
          </label>
          <input
            id="fund-title"
            type="text"
            className="input-ui"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ví dụ: Thu quỹ tháng 5, mua phấn viết..."
            required
            disabled={isSubmitting}
          />
        </div>

        <div>
          <label htmlFor="fund-amount" className="label-ui">
            Số tiền (VNĐ) <span className="text-[var(--red-text)]">*</span>
          </label>
          <input
            id="fund-amount"
            type="number"
            className="input-ui tabular-nums"
            value={amount}
            onChange={(e) =>
              setAmount(e.target.value ? Number(e.target.value) : "")
            }
            placeholder="Nhập số tiền..."
            min="1000"
            required
            disabled={isSubmitting}
          />
          <p className="text-[11px] text-[var(--ink-3)] mt-1">Tối thiểu 1.000 đ</p>
        </div>

        <div>
          <label htmlFor="fund-description" className="label-ui">
            Mô tả chi tiết
          </label>
          <textarea
            id="fund-description"
            className="input-ui py-2.5 h-auto min-h-[80px] resize-none"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ghi chú thêm về khoản thu/chi..."
            disabled={isSubmitting}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-3 border-t border-[var(--rule)]">
        <button
          type="button"
          onClick={onClose}
          className="btn-ui btn-ui-secondary"
          disabled={isSubmitting}
        >
          Hủy
        </button>
        <button
          type="submit"
          className="btn-ui btn-ui-primary"
          disabled={isSubmitting || !title || !amount}
        >
          {isSubmitting ? "Đang lưu..." : "Lưu giao dịch"}
        </button>
      </div>
    </form>
  );
};

export const FundFormModal: React.FC<FundFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  defaultType = "INCOME",
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Thêm giao dịch mới">
      <FundFormContent
        key={`${isOpen ? "open" : "closed"}-${defaultType}`}
        defaultType={defaultType}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    </Modal>
  );
};
