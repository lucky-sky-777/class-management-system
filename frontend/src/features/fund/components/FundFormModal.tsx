import React, { useState } from "react";
import { ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { Button, FormField, Input, Modal, Textarea } from "@shared/components/ui";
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
  if (!isOpen) return null;
  return (
    <FundFormModalContent
      key={defaultType}
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={onSubmit}
      defaultType={defaultType}
    />
  );
};

const FundFormModalContent: React.FC<FundFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  defaultType = "INCOME",
}) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState<string>("");
  const [type, setType] = useState<"INCOME" | "EXPENSE">(defaultType);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!title.trim()) {
      setError("Vui lòng nhập tiêu đề giao dịch.");
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount < 1000) {
      setError("Số tiền tối thiểu là 1.000 đ.");
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      const success = await onSubmit({
        title: title.trim(),
        description: description.trim(),
        amount: numericAmount,
        type,
      });
      if (success) {
        onClose();
      } else {
        setError("Không thể lưu giao dịch. Vui lòng thử lại.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? () => {} : onClose}
      closeOnBackdrop={!isSubmitting}
      size="md"
      mobileSheet
      title="Thêm giao dịch quỹ mới"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button
            type="submit"
            form="fund-form"
            variant="primary"
            isLoading={isSubmitting}
            loadingText="Đang lưu…"
            disabled={!title.trim() || !amount}
          >
            Lưu giao dịch
          </Button>
        </div>
      }
    >
      <form id="fund-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-lg)]">
          <button
            type="button"
            aria-pressed={type === "INCOME"}
            onClick={() => setType("INCOME")}
            className={[
              "flex items-center justify-center gap-2 py-2 rounded-[var(--r-md)] text-sm font-semibold transition-[background-color,color,box-shadow] duration-140",
              type === "INCOME"
                ? "bg-[var(--bg-surface)] text-[var(--green-text)] shadow-[var(--shadow-xs)]"
                : "text-[var(--ink-3)] hover:text-[var(--ink-1)]",
            ].join(" ")}
          >
            <ArrowDownCircle className="w-4 h-4" aria-hidden="true" />
            <span>Khoản thu</span>
          </button>
          <button
            type="button"
            aria-pressed={type === "EXPENSE"}
            onClick={() => setType("EXPENSE")}
            className={[
              "flex items-center justify-center gap-2 py-2 rounded-[var(--r-md)] text-sm font-semibold transition-[background-color,color,box-shadow] duration-140",
              type === "EXPENSE"
                ? "bg-[var(--bg-surface)] text-[var(--primary-text)] shadow-[var(--shadow-xs)]"
                : "text-[var(--ink-3)] hover:text-[var(--ink-1)]",
            ].join(" ")}
          >
            <ArrowUpCircle className="w-4 h-4" aria-hidden="true" />
            <span>Khoản chi</span>
          </button>
        </div>

        {error && (
          <div role="alert" className="alert alert-danger text-xs font-medium">
            {error}
          </div>
        )}

        <FormField label="Tiêu đề giao dịch" required>
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="text"
              data-autofocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Thu quỹ tháng 5, Mua phấn viết…"
              required
              disabled={isSubmitting}
            />
          )}
        </FormField>

        <FormField
          label="Số tiền (VNĐ)"
          required
          helper={
            Number(amount) >= 1000
              ? `Hiển thị: ${new Intl.NumberFormat("vi-VN").format(Number(amount))} đ`
              : "Tối thiểu 1.000 đ"
          }
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="number"
              inputMode="numeric"
              min={1000}
              step={1000}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Nhập số tiền…"
              required
              disabled={isSubmitting}
              className="tabular-nums"
            />
          )}
        </FormField>

        <FormField label="Mô tả chi tiết">
          {(fieldProps) => (
            <Textarea
              {...fieldProps}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ghi chú thêm về khoản thu/chi này…"
              disabled={isSubmitting}
            />
          )}
        </FormField>
      </form>
    </Modal>
  );
};
