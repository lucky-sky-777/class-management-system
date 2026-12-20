import React, { useEffect, useState } from "react";
import { Button, DescriptionList, Icons } from "@/components/lg";
import { Modal } from "@shared/components/ui/Modal";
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
      title="Mã QR thanh toán chung"
      footer={
        qrUrl ? (
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="ui"
              onClick={() => window.open(qrUrl, "_blank")}
            >
              <Icons.ArrowUpRight size={16} />
              Mở ảnh QR
            </Button>
            <Button
              type="button"
              variant="accent"
              size="ui"
              onClick={() => {
                const link = document.createElement("a");
                link.href = qrUrl;
                link.download = `QR_Quy_Lop_${bankConfig?.account_number || ""}.png`;
                link.click();
              }}
            >
              <Icons.Download size={16} />
              Tải mã QR
            </Button>
          </div>
        ) : undefined
      }
    >
      <div className="flex flex-col gap-4">
        <DescriptionList
          items={[
            { label: "Ngân hàng", value: bankConfig?.bank_code || "—" },
            { label: "Số tài khoản", value: bankConfig?.account_number || "—" },
            { label: "Chủ tài khoản", value: bankConfig?.account_name || "—" },
          ]}
        />

        <div className="flex min-h-[14rem] flex-col items-center justify-center rounded-ui-card bg-surface-2 p-4">
          {isLoading ? (
            <div className="size-7 animate-spin rounded-pill border-2 border-hairline-strong border-t-accent-strong" />
          ) : error ? (
            <p className="text-ui-callout text-danger-text">{error}</p>
          ) : qrUrl ? (
            <div className="flex flex-col items-center gap-2 text-center">
              <img
                src={qrUrl}
                alt="Bank QR Code"
                className="size-48 rounded-ui-control bg-white object-contain p-2 shadow-elev-1"
              />
              <p className="text-ui-caption text-ink-2">
                Quét mã này để thanh toán trực tiếp cho quỹ lớp.
              </p>
            </div>
          ) : (
            <p className="text-ui-callout text-ink-2">Chưa có mã QR.</p>
          )}
        </div>
      </div>
    </Modal>
  );
};
