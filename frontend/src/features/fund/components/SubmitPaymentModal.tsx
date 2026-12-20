import React, { useState } from "react";
import { Button, Icons, UIInput } from "@/components/lg";
import { Modal } from "@shared/components/ui/Modal";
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
}) => {
  const [proofUrl, setProofUrl] = useState("");
  const { submitPayment, isLoading } = useFundPayment(classId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofUrl.trim()) return;

    const success = await submitPayment(fundId, { proof_url: proofUrl });
    if (success) {
      setProofUrl("");
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Nộp minh chứng thanh toán"
      footer={
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="ui"
            onClick={onClose}
            disabled={isLoading}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            form="submit-payment-form"
            variant="accent"
            size="ui"
            disabled={isLoading || !proofUrl.trim()}
          >
            {isLoading ? "Đang gửi..." : "Gửi minh chứng"}
          </Button>
        </div>
      }
    >
      <form id="submit-payment-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="rounded-ui-control bg-surface-2 p-3">
          <p className="text-ui-caption text-ink-2">Khoản thu</p>
          <p className="text-ui-headline text-ink">{fundTitle}</p>
          <p className="mt-1 text-ui-title-3 tabular-nums text-accent-strong">
            {fundAmount.toLocaleString("vi-VN")} đ
          </p>
          {fundDescription && (
            <p className="mt-1 text-ui-callout text-ink-2">{fundDescription}</p>
          )}
        </div>

        {qrCodeUrl && (
          <div className="flex flex-col items-center justify-center rounded-ui-card bg-surface-2 p-4 text-center">
            <p className="mb-2 text-ui-subhead text-ink-2">Quét mã để thanh toán</p>
            <img
              src={qrCodeUrl}
              alt="Payment QR Code"
              className="w-44 rounded-ui-control bg-white p-2 shadow-elev-1"
            />
            <p className="mt-2 text-ui-caption text-ink-2">
              Vui lòng kiểm tra lại số tiền trước khi chuyển.
            </p>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="payment-proof" className="text-ui-subhead text-ink-2">
            Đường dẫn ảnh minh chứng
          </label>
          <UIInput
            id="payment-proof"
            type="url"
            value={proofUrl}
            onChange={(e) => setProofUrl(e.target.value)}
            placeholder="https://example.com/image.jpg"
            required
            disabled={isLoading}
            icon={<Icons.LinkIcon size={16} />}
          />
          <p className="text-ui-caption text-ink-2">
            Dán link ảnh màn hình chuyển khoản thành công của bạn.
          </p>
        </div>
      </form>
    </Modal>
  );
};
