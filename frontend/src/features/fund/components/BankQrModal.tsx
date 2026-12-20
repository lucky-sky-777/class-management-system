import React, { useEffect, useState } from "react";
import { QrCode, Building2, CreditCard, User, ExternalLink } from "lucide-react";
import { ErrorState, LoadingState, Modal } from "@shared/components/ui";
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
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      mobileSheet
      title={
        <span className="inline-flex items-center gap-2">
          <QrCode className="w-5 h-5 text-[var(--primary)]" aria-hidden="true" />
          <span>Mã QR thanh toán quỹ lớp</span>
        </span>
      }
    >
      {isOpen && (
        <BankQrModalContent
          key={`${bankConfig?.bank_code ?? ""}-${bankConfig?.account_number ?? ""}`}
          bankConfig={bankConfig}
        />
      )}
    </Modal>
  );
};

const BankQrModalContent: React.FC<{ bankConfig: BankConfig | null }> = ({
  bankConfig,
}) => {
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(bankConfig));
  const [error, setError] = useState<string | null>(
    bankConfig ? null : "Chưa có cấu hình tài khoản ngân hàng lớp.",
  );

  useEffect(() => {
    if (!bankConfig) return;

    let cancelled = false;

    fundAPI
      .getQrCodeUrl({
        bank_code: bankConfig.bank_code,
        account_number: bankConfig.account_number,
        account_name: bankConfig.account_name,
        amount: 0,
        notes: "Thanh toán quỹ lớp",
      })
      .then((res) => {
        if (cancelled) return;
        if (res.success) {
          setQrUrl(res.data.qr_code_url);
        } else {
          setError(res.message || "Không thể tải mã QR.");
        }
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Failed to load bank QR code:", err);
        setError("Lỗi khi tải mã QR thanh toán.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [bankConfig]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
      <dl className="bg-[var(--bg-surface-2)] rounded-[var(--r-xl)] p-4 border border-[var(--rule)] space-y-4">
        <div>
          <dt className="text-xs font-medium text-[var(--ink-3)]">Mã ngân hàng (BIN)</dt>
          <dd className="text-sm font-semibold text-[var(--ink-1)] flex items-center gap-2 mt-1 tabular-nums font-mono">
            <Building2 className="w-4 h-4 text-[var(--ink-3)]" aria-hidden="true" />
            <span>{bankConfig?.bank_code || "—"}</span>
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-[var(--ink-3)]">Số tài khoản</dt>
          <dd className="text-sm font-semibold text-[var(--ink-1)] flex items-center gap-2 mt-1 tabular-nums font-mono">
            <CreditCard className="w-4 h-4 text-[var(--ink-3)]" aria-hidden="true" />
            <span>{bankConfig?.account_number || "—"}</span>
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-[var(--ink-3)]">Chủ tài khoản</dt>
          <dd className="text-sm font-semibold text-[var(--ink-1)] flex items-center gap-2 mt-1">
            <User className="w-4 h-4 text-[var(--ink-3)]" aria-hidden="true" />
            <span>{bankConfig?.account_name || "—"}</span>
          </dd>
        </div>
      </dl>

      <div className="flex flex-col items-center justify-center p-4 rounded-[var(--r-xl)] border border-dashed border-[var(--rule-md)] bg-[var(--bg-surface-2)]/50 min-h-[220px]">
        {isLoading ? (
          <LoadingState size="sm" label="Đang tạo mã QR…" />
        ) : error ? (
          <ErrorState message={error} className="border-0 bg-transparent py-4" />
        ) : qrUrl ? (
          <div className="text-center space-y-3">
            {/* Dedicated white quiet-zone so QR scanners always read in dark mode */}
            <div className="inline-block p-2.5 bg-white rounded-[var(--r-lg)] shadow-[var(--shadow-sm)]">
              <img
                src={qrUrl}
                alt="Mã QR ngân hàng quỹ lớp"
                className="w-44 h-44 object-contain"
              />
            </div>
            <div className="space-y-1.5">
              <p className="text-xs text-[var(--ink-3)]">
                Quét mã để chuyển khoản vào quỹ lớp.
              </p>
              <a
                href={qrUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Mở ảnh QR trong tab mới</span>
              </a>
            </div>
          </div>
        ) : (
          <p className="text-sm text-[var(--ink-3)]">Chưa có mã QR.</p>
        )}
      </div>
    </div>
  );
};
