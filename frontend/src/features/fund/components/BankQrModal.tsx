import React, { useEffect, useState } from "react";
import { Modal } from "@shared/components/ui/Modal";
import { Button } from "@shared/components/Button";
import {
  QrCode,
  Building2,
  CreditCard,
  User,
  Download,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { fundAPI } from "../api";
import type { BankConfig } from "../types";

interface BankQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  bankConfig: BankConfig | null;
}

export const BankQrModal: React.FC<BankQrModalProps> = ({
  isOpen,
  onClose,
  bankConfig,
}) => {
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (!bankConfig) {
      setError("Chưa có cấu hình tài khoản ngân hàng lớp.");
      return;
    }

    const fetchQr = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const res = await fundAPI.getQrCodeUrl({
          bank_code: bankConfig.bank_code,
          account_number: bankConfig.account_number,
          account_name: bankConfig.account_name,
          amount: 0,
          notes: "Thanh toán quỹ lớp",
        });

        if (res.success) {
          setQrUrl(res.data.qr_code_url);
        } else {
          setError(res.message || "Không thể tải mã QR");
        }
      } catch (err) {
        console.error("Failed to load bank QR code:", err);
        setError("Lỗi khi tải mã QR");
      } finally {
        setIsLoading(false);
      }
    };

    fetchQr();
  }, [isOpen, bankConfig]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={
        <span className="flex items-center gap-2">
          <QrCode className="w-5 h-5 text-[var(--primary)]" aria-hidden="true" />
          <span>Mã QR thanh toán quỹ lớp</span>
        </span>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[var(--bg-surface-2)] rounded-[var(--r-xl)] p-4 border border-[var(--rule)] space-y-4">
            <div>
              <div className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-wider mb-1">
                Ngân hàng
              </div>
              <div className="text-sm font-semibold text-[var(--ink-1)] flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[var(--ink-3)]" aria-hidden="true" />
                {bankConfig?.bank_code || "—"}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-wider mb-1">
                Số tài khoản
              </div>
              <div className="text-sm font-mono font-semibold text-[var(--ink-1)] flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[var(--ink-3)]" aria-hidden="true" />
                {bankConfig?.account_number || "—"}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-wider mb-1">
                Chủ tài khoản
              </div>
              <div className="text-sm font-semibold text-[var(--ink-1)] flex items-center gap-2">
                <User className="w-4 h-4 text-[var(--ink-3)]" aria-hidden="true" />
                {bankConfig?.account_name || "—"}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center p-4 rounded-[var(--r-xl)] border border-dashed border-[var(--rule-md)] bg-[var(--bg-surface)] min-h-[220px]">
            {isLoading ? (
              <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
            ) : error ? (
              <div className="text-sm text-[var(--red-text)] text-center">
                {error}
              </div>
            ) : qrUrl ? (
              <div className="text-center space-y-3">
                <div className="relative group p-3 bg-white rounded-[var(--r-xl)] border border-[var(--rule)] shadow-[var(--shadow-xs)] inline-block">
                  <img
                    src={qrUrl}
                    alt="Mã QR ngân hàng"
                    className="w-44 h-44 mx-auto rounded-[var(--r-md)]"
                  />
                  <button
                    type="button"
                    onClick={() => window.open(qrUrl, "_blank")}
                    aria-label="Mở ảnh QR trong tab mới"
                    className="absolute top-2 right-2 p-1.5 bg-[var(--bg-surface)] rounded-full border border-[var(--rule)] shadow-[var(--shadow-sm)] text-[var(--ink-2)] hover:text-[var(--ink-1)]"
                    title="Mở ảnh QR"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-[var(--ink-3)]">
                  Quét mã này để thanh toán trực tiếp cho quỹ lớp.
                </p>
              </div>
            ) : (
              <div className="text-sm text-[var(--ink-3)]">Chưa có mã QR.</div>
            )}
          </div>
        </div>

        {qrUrl && (
          <div className="flex justify-end">
            <Button
              variant="secondary"
              onClick={() => {
                const link = document.createElement("a");
                link.href = qrUrl;
                link.download = `QR_Quy_Lop_${bankConfig?.account_number || ""}.png`;
                link.click();
              }}
              leftIcon={<Download className="w-4 h-4" />}
            >
              Tải mã QR về máy
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
};
