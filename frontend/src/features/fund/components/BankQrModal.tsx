import React, { useEffect, useState } from "react";
import { Icons } from "@shared/components/icons";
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
      title="Mã QR thanh toán quỹ lớp"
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
    <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2">
      <div className="rounded-ui-card border border-hairline bg-canvas-subtle p-4">
        <dl className="divide-y divide-hairline text-sm">
          <div className="py-2.5 first:pt-0">
            <dt className="text-xs font-medium text-ink-3">Mã ngân hàng (BIN)</dt>
            <dd className="mt-0.5 font-mono font-semibold text-ink">
              {bankConfig?.bank_code || "—"}
            </dd>
          </div>
          <div className="py-2.5">
            <dt className="text-xs font-medium text-ink-3">Số tài khoản</dt>
            <dd className="mt-0.5 font-mono font-semibold tabular-nums text-ink">
              {bankConfig?.account_number || "—"}
            </dd>
          </div>
          <div className="py-2.5 last:pb-0">
            <dt className="text-xs font-medium text-ink-3">Chủ tài khoản</dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {bankConfig?.account_name || "—"}
            </dd>
          </div>
        </dl>
      </div>

      <div className="flex min-h-56 flex-col items-center justify-center rounded-ui-card border border-hairline bg-canvas-subtle p-4">
        {isLoading ? (
          <LoadingState size="sm" label="Đang tạo mã QR…" />
        ) : error ? (
          <ErrorState message={error} className="border-0 bg-transparent py-4 shadow-none" />
        ) : qrUrl ? (
          <div className="space-y-3 text-center">
            <div className="inline-block rounded-ui-control border border-hairline bg-white p-2.5">
              <img
                src={qrUrl}
                alt="Mã QR ngân hàng quỹ lớp"
                className="size-44 object-contain"
              />
            </div>
            <div className="space-y-1">
              <p className="text-xs text-ink-2">
                Quét mã để chuyển khoản vào quỹ lớp.
              </p>
              <a
                href={qrUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent-strong hover:underline"
              >
                <Icons.ArrowUpRight size={13} />
                <span>Mở ảnh QR trong tab mới</span>
              </a>
            </div>
          </div>
        ) : (
          <p className="text-sm text-ink-2">Chưa có mã QR.</p>
        )}
      </div>
    </div>
  );
};
