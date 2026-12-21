import React, { useEffect, useState } from "react";
import { Download, ExternalLink } from "lucide-react";
import { Modal } from "@shared/components/ui/Modal";
import { Button } from "@shared/components/ui/Button";
import { fundAPI } from "../api";
import type { BankConfig } from "../types";

interface BankQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  bankConfig: BankConfig | null;
}

const BankQrContent: React.FC<{
  onClose: () => void;
  bankConfig: BankConfig | null;
}> = ({ onClose, bankConfig }) => {
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(bankConfig));
  const [error, setError] = useState<string | null>(
    bankConfig ? null : "Chưa có cấu hình tài khoản ngân hàng lớp.",
  );

  useEffect(() => {
    if (!bankConfig) return;
    let active = true;

    fundAPI
      .getQrCodeUrl({
        bank_code: bankConfig.bank_code,
        account_number: bankConfig.account_number,
        account_name: bankConfig.account_name,
        amount: 0,
        notes: "Thanh toán quỹ lớp",
      })
      .then((res) => {
        if (!active) return;
        if (res.success) {
          setQrUrl(res.data.qr_code_url);
        } else {
          setError(res.message || "Không thể tải mã QR");
        }
      })
      .catch((err) => {
        console.error("Failed to load bank QR code:", err);
        if (active) setError("Lỗi khi tải mã QR");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [bankConfig]);

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Mã QR thanh toán quỹ lớp"
      footer={
        qrUrl ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              const link = document.createElement("a");
              link.href = qrUrl;
              link.download = `QR_Quy_Lop_${bankConfig?.account_number || ""}.png`;
              link.click();
            }}
          >
            <Download size={14} aria-hidden="true" />
            <span>Tải mã QR về máy</span>
          </Button>
        ) : undefined
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <dl className="bg-[var(--bg-surface-2)]/70 rounded-xl p-4 border border-[var(--rule)] space-y-3">
          <div>
            <dt className="text-xs text-[var(--ink-3)]">Ngân hàng</dt>
            <dd className="text-sm font-medium text-[var(--ink-1)] mt-0.5 tabular-nums">
              {bankConfig?.bank_code || "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--ink-3)]">Số tài khoản</dt>
            <dd className="text-sm font-medium text-[var(--ink-1)] mt-0.5 font-mono tabular-nums break-all">
              {bankConfig?.account_number || "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--ink-3)]">Chủ tài khoản</dt>
            <dd className="text-sm font-medium text-[var(--ink-1)] mt-0.5 break-words">
              {bankConfig?.account_name || "—"}
            </dd>
          </div>
        </dl>

        <div className="flex flex-col items-center justify-center p-4 rounded-xl border border-[var(--rule)] bg-white min-h-[220px]">
          {isLoading ? (
            <div className="w-8 h-8 border-2 border-[var(--rule)] border-t-[var(--primary)] rounded-full animate-spin" />
          ) : error ? (
            <p className="text-sm text-[var(--red-text)] text-center">{error}</p>
          ) : qrUrl ? (
            <div className="text-center space-y-2.5">
              <div className="relative group">
                <img
                  src={qrUrl}
                  alt="Mã QR chuyển khoản quỹ lớp"
                  width={192}
                  height={192}
                  className="w-48 h-48 mx-auto rounded-lg object-contain"
                />
                <button
                  type="button"
                  onClick={() =>
                    window.open(qrUrl, "_blank", "noopener,noreferrer")
                  }
                  aria-label="Mở ảnh mã QR trong tab mới"
                  className="absolute top-1.5 right-1.5 w-8 h-8 rounded-full bg-white/95 text-[#111] border border-black/10 shadow-sm flex items-center justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
                >
                  <ExternalLink size={14} aria-hidden="true" />
                </button>
              </div>
              <p className="text-xs text-[#6E6E73]">
                Quét mã để thanh toán quỹ lớp.
              </p>
            </div>
          ) : (
            <p className="text-sm text-[#6E6E73]">Chưa có mã QR.</p>
          )}
        </div>
      </div>
    </Modal>
  );
};

export const BankQrModal: React.FC<BankQrModalProps> = ({
  isOpen,
  onClose,
  bankConfig,
}) => {
  if (!isOpen) return null;
  return (
    <BankQrContent
      key={bankConfig?.account_number ?? "empty"}
      onClose={onClose}
      bankConfig={bankConfig}
    />
  );
};
