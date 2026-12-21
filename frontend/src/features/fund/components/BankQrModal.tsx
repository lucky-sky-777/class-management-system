import React, { useEffect, useState } from "react";
import * as Icons from "@/components/lg/icons";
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
      <div className="rounded-lg border border-hairline bg-surface-2/60 p-4">
        <dl className="divide-y divide-hairline">
          {[
            { label: "Mã ngân hàng (BIN)", value: bankConfig?.bank_code || "—" },
            { label: "Số tài khoản", value: bankConfig?.account_number || "—" },
            { label: "Chủ tài khoản", value: bankConfig?.account_name || "—" },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
              <dt className="text-xs text-ink-3">{item.label}</dt>
              <dd className="font-mono text-xs font-medium text-ink">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="flex min-h-56 flex-col items-center justify-center rounded-ui-card bg-surface-2 p-4">
        {isLoading ? (
          <LoadingState size="sm" label="Đang tạo mã QR…" />
        ) : error ? (
          <ErrorState message={error} className="py-4 shadow-none" />
        ) : qrUrl ? (
          <div className="space-y-3 text-center">
            <div className="inline-block rounded-ui-control bg-white p-2.5 shadow-elev-1"> {/* lg-audit-ignore: QR code requires white quiet zone */}
              <img
                src={qrUrl}
                alt="Mã QR ngân hàng quỹ lớp"
                className="size-44 object-contain"
              />
            </div>
            <div className="space-y-1.5">
              <p className="text-ui-caption text-ink-2">
                Quét mã để chuyển khoản vào quỹ lớp.
              </p>
              <a // lg-audit-ignore: external QR image URL
                href={qrUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-ui-caption font-medium text-accent-strong hover:underline"
              >
                <Icons.ArrowUpRight size={14} />
                <span>Mở ảnh QR trong tab mới</span>
              </a>
            </div>
          </div>
        ) : (
          <p className="text-ui-callout text-ink-2">Chưa có mã QR.</p>
        )}
      </div>
    </div>
  );
};
