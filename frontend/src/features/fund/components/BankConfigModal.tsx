import React, { useState, useEffect } from "react";
import { Modal } from "@shared/components/ui/Modal";
import { Button } from "@shared/components/Button";
import { Building2, Save } from "lucide-react";
import { fundAPI } from "../api";
import type { VietQrBankResponseDto, BankConfig } from "../types";

interface BankConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialConfig: BankConfig | null;
  onSave: (config: BankConfig) => void;
}

export const BankConfigModal: React.FC<BankConfigModalProps> = ({
  isOpen,
  onClose,
  initialConfig,
  onSave,
}) => {
  const [banks, setBanks] = useState<VietQrBankResponseDto[]>([]);
  const [selectedBankBin, setSelectedBankBin] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [prevOpen, setPrevOpen] = useState(false);

  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen);
    if (isOpen) {
      if (initialConfig) {
        setSelectedBankBin(initialConfig.bank_code);
        setAccountNumber(initialConfig.account_number);
        setAccountName(initialConfig.account_name);
      } else {
        setAccountNumber("");
        setAccountName("");
      }
    }
  }

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    const load = async () => {
      setIsLoading(true);
      try {
        const res = await fundAPI.getBanks();
        if (!cancelled && res.success) {
          setBanks(res.data);
          if (res.data.length > 0 && !initialConfig) {
            setSelectedBankBin(res.data[0].bin);
          }
        }
      } catch (err) {
        console.error("Lỗi tải danh sách ngân hàng", err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [isOpen, initialConfig]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBankBin || !accountNumber) return;

    onSave({
      bank_code: selectedBankBin,
      account_number: accountNumber,
      account_name: accountName,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      title={
        <span className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[var(--primary)]" aria-hidden="true" />
          <span>Cài đặt tài khoản quỹ lớp</span>
        </span>
      }
    >
      <form onSubmit={handleSave} className="space-y-4">
        <p className="text-sm text-[var(--ink-2)]">
          Tài khoản này sẽ được dùng làm thông tin nhận tiền mặc định cho các
          khoản thu của lớp.
        </p>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="bank-select" className="input-label">
            Ngân hàng thụ hưởng *
          </label>
          <div className="input-field">
            <select
              id="bank-select"
              value={selectedBankBin}
              onChange={(e) => setSelectedBankBin(e.target.value)}
              required
              disabled={isLoading}
            >
              {isLoading && banks.length === 0 ? (
                <option>Đang tải danh sách ngân hàng…</option>
              ) : (
                banks.map((b) => (
                  <option key={b.id} value={b.bin}>
                    {b.shortName || b.short_name} — {b.name}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="bank-account-number" className="input-label">
            Số tài khoản *
          </label>
          <div className="input-field">
            <input
              id="bank-account-number"
              type="text"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="Nhập số tài khoản…"
              className="font-mono"
              required
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="bank-account-name" className="input-label">
            Tên chủ tài khoản
          </label>
          <div className="input-field">
            <input
              id="bank-account-name"
              type="text"
              value={accountName}
              onChange={(e) => setAccountName(e.target.value.toUpperCase())}
              placeholder="VÍ DỤ: NGUYEN VAN A"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            variant="primary"
            leftIcon={<Save className="w-4 h-4" />}
            disabled={isLoading || !selectedBankBin || !accountNumber}
          >
            Lưu cấu hình
          </Button>
        </div>
      </form>
    </Modal>
  );
};
