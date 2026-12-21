import React, { useState } from "react";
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
      title="Nộp minh chứng thanh toán"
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
        <div className="space-y-1 rounded-ui-card border border-hairline bg-canvas-subtle p-3.5">
          <p className="text-[11px] font-medium text-ink-3 uppercase">Khoản thu</p>
          <p className="text-sm font-semibold text-ink">{fundTitle}</p>
          <p className="text-lg font-semibold tabular-nums text-ink">
            {new Intl.NumberFormat("vi-VN").format(fundAmount)} đ
          </p>
          {fundDescription && (
            <p className="pt-0.5 text-xs text-ink-2">{fundDescription}</p>
          )}
        </div>

        {qrCodeUrl && (
          <div className="flex flex-col items-center justify-center space-y-2.5 rounded-ui-card border border-hairline bg-canvas-subtle p-4">
            <p className="text-xs font-medium text-ink-2">Quét mã để thanh toán</p>
            <div className="rounded-ui-control border border-hairline bg-white p-2.5">
              <img
                src={qrCodeUrl}
                alt="Mã QR thanh toán"
                className="size-44 object-contain"
              />
            </div>
            <p className="max-w-60 text-center text-xs text-ink-2">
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
