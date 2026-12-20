import React, { useState } from "react";
import { Upload } from "lucide-react";
import { Button, FormField, Input, Modal } from "@shared/components/ui";
import type { ID } from "@shared/utils/common";
import { useFundPayment } from "../hooks/useFund";

interface SubmitPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  fundId: ID;
  classId: ID;
  fundTitle: string;
  fundDescription: string;
  fundAmount: number;
  qrCodeUrl?: string;
  onSubmitted?: () => void;
}

export const SubmitPaymentModal: React.FC<SubmitPaymentModalProps> = ({
  isOpen,
  onClose,
  fundId,
  classId,
  fundTitle,
  fundAmount,
  qrCodeUrl,
  fundDescription,
  onSubmitted,
}) => {
  const [proofUrl, setProofUrl] = useState("");
  const { submitPayment, isLoading } = useFundPayment(classId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = proofUrl.trim();
    if (!trimmed) return;

    const success = await submitPayment(fundId, { proof_url: trimmed });
    if (success) {
      setProofUrl("");
      onSubmitted?.();
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isLoading ? () => {} : onClose}
      closeOnBackdrop={!isLoading}
      size="md"
      mobileSheet
      title={
        <span className="inline-flex items-center gap-2">
          <Upload className="w-5 h-5 text-[var(--primary)]" aria-hidden="true" />
          <span>Nộp minh chứng thanh toán</span>
        </span>
      }
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Hủy
          </Button>
          <Button
            type="submit"
            form="submit-payment-form"
            variant="primary"
            isLoading={isLoading}
            loadingText="Đang gửi…"
            disabled={!proofUrl.trim()}
          >
            Gửi minh chứng
          </Button>
        </div>
      }
    >
      <form id="submit-payment-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3.5 bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-lg)] space-y-1">
          <p className="text-xs font-medium text-[var(--ink-3)]">Khoản thu</p>
          <p className="text-sm font-bold text-[var(--ink-1)]">{fundTitle}</p>
          <p className="text-base font-bold text-[var(--primary)] tabular-nums">
            {new Intl.NumberFormat("vi-VN").format(fundAmount)} đ
          </p>
          {fundDescription && (
            <p className="text-xs text-[var(--ink-2)] pt-1">{fundDescription}</p>
          )}
        </div>

        {qrCodeUrl && (
          <div className="flex flex-col items-center justify-center p-4 border border-[var(--rule)] rounded-[var(--r-xl)] bg-[var(--bg-surface-2)]/60 space-y-2.5">
            <p className="text-xs font-semibold text-[var(--ink-2)] uppercase tracking-wider">
              Quét mã để thanh toán
            </p>
            {/* White quiet-zone solely behind the QR image so scanners read reliably in dark mode */}
            <div className="p-2.5 bg-white rounded-[var(--r-lg)] shadow-[var(--shadow-xs)]">
              <img
                src={qrCodeUrl}
                alt="Mã QR thanh toán"
                className="w-44 h-44 object-contain"
              />
            </div>
            <p className="text-xs text-[var(--ink-3)] text-center max-w-[240px]">
              Vui lòng kiểm tra kỹ số tiền và nội dung trước khi chuyển khoản.
            </p>
          </div>
        )}

        <FormField
          label="Đường dẫn ảnh minh chứng"
          required
          helper="Dán liên kết ảnh chụp màn hình giao dịch chuyển khoản thành công."
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="url"
              inputMode="url"
              spellCheck={false}
              value={proofUrl}
              onChange={(e) => setProofUrl(e.target.value)}
              placeholder="https://example.com/minh-chung.jpg"
              required
              disabled={isLoading}
            />
          )}
        </FormField>
      </form>
    </Modal>
  );
};
