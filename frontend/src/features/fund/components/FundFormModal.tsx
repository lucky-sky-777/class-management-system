import React, { useState } from "react";
import { SegmentedControl } from "@/components/lg";
import { Button, Drawer, FormField, Input, Textarea } from "@shared/components/ui";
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
    <Drawer
      isOpen={isOpen}
      onClose={isSubmitting ? () => {} : onClose}
      closeOnBackdrop={!isSubmitting}
      size="sm"
      title="Thêm giao dịch quỹ"
      subtitle="Ghi nhận khoản thu hoặc khoản chi mới cho lớp."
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
        <SegmentedControl
          aria-label="Loại giao dịch"
          size="sm"
          block
          value={type}
          onChange={setType}
          options={[
            { value: "INCOME", label: "Khoản thu" },
            { value: "EXPENSE", label: "Khoản chi" },
          ]}
        />

        {error && (
          <div
            role="alert"
            className="rounded-ui-control border border-danger/25 bg-danger/8 px-3 py-2.5 text-ui-caption text-danger-text"
          >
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
    </Drawer>
  );
};
