import React, { useState } from "react";
import { Modal } from "@shared/components/ui/Modal";
import { Button } from "@shared/components/Button";
import { Upload } from "lucide-react";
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
      size="md"
      title={
        <span className="flex items-center gap-2">
          <Upload className="w-5 h-5 text-[var(--primary)]" aria-hidden="true" />
          <span>Nộp minh chứng thanh toán</span>
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3.5 bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-lg)] space-y-1">
          <p className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-wider">
            Khoản thu
          </p>
          <p className="text-sm font-semibold text-[var(--ink-1)]">
            {fundTitle}
          </p>
          <p className="text-base font-mono font-bold text-[var(--primary-text)] tabular-nums">
            {fundAmount.toLocaleString("vi-VN")} đ
          </p>
          {fundDescription && (
            <p className="text-xs text-[var(--ink-2)] pt-1">{fundDescription}</p>
          )}
        </div>

        {qrCodeUrl && (
          <div className="flex flex-col items-center justify-center p-4 border border-[var(--rule)] rounded-[var(--r-xl)] bg-white">
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
              Quét mã để thanh toán
            </p>
            <img
              src={qrCodeUrl}
              alt="Mã QR thanh toán"
              className="w-44 h-auto rounded-[var(--r-md)]"
            />
            <p className="text-xs text-slate-500 mt-2 text-center max-w-[220px]">
              Vui lòng kiểm tra lại số tiền trước khi chuyển khoản.
            </p>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="payment-proof-url" className="input-label">
            Đường dẫn ảnh minh chứng *
          </label>
          <div className="input-field">
            <input
              id="payment-proof-url"
              type="url"
              value={proofUrl}
              onChange={(e) => setProofUrl(e.target.value)}
              placeholder="https://example.com/image.jpg…"
              required
              disabled={isLoading}
            />
          </div>
          <span className="input-helper">
            Dán đường dẫn ảnh chụp màn hình chuyển khoản thành công của bạn.
          </span>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isLoading}
          >
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading}
            disabled={!proofUrl.trim()}
          >
            {isLoading ? "Đang gửi…" : "Gửi minh chứng"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
