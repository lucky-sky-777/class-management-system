import React, { useState, useEffect } from "react";
import { Modal } from "@shared/components/ui/Modal";
import { Building2, CreditCard, User, Save } from "lucide-react";
import { fundAPI } from "../api";
import type { VietQrBankResponseDto, BankConfig } from "../types";

interface BankConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialConfig: BankConfig | null;
  onSave: (config: BankConfig) => void;
}

const BankConfigForm: React.FC<{
  initialConfig: BankConfig | null;
  onClose: () => void;
  onSave: (config: BankConfig) => void;
}> = ({ initialConfig, onClose, onSave }) => {
  const [banks, setBanks] = useState<VietQrBankResponseDto[]>([]);
  const [selectedBankBin, setSelectedBankBin] = useState(
    initialConfig?.bank_code || "",
  );
  const [accountNumber, setAccountNumber] = useState(
    initialConfig?.account_number || "",
  );
  const [accountName, setAccountName] = useState(
    initialConfig?.account_name || "",
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fundAPI
      .getBanks()
      .then((res) => {
        if (cancelled) return;
        if (res.success) {
          setBanks(res.data);
          if (res.data.length > 0 && !initialConfig) {
            setSelectedBankBin(res.data[0].bin);
          }
        }
      })
      .catch(() => {
        // Leave empty list
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialConfig]);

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
    <form onSubmit={handleSave} className="space-y-4">
      <p className="text-[13px] text-[var(--ink-2)] -mt-1">
        Tài khoản này sẽ được dùng làm thông tin nhận tiền mặc định cho các khoản thu.
      </p>

      <div>
        <label htmlFor="bank-select" className="label-ui flex items-center gap-1.5">
          <Building2 size={13} strokeWidth={1.75} aria-hidden="true" />
          <span>Ngân hàng thụ hưởng *</span>
        </label>
        <select
          id="bank-select"
          value={selectedBankBin}
          onChange={(e) => setSelectedBankBin(e.target.value)}
          className="input-ui"
          required
          disabled={isLoading}
        >
          {isLoading && banks.length === 0 ? (
            <option>Đang tải danh sách ngân hàng...</option>
          ) : (
            banks.map((b) => (
              <option key={b.id} value={b.bin}>
                {b.shortName || b.short_name} - {b.name}
              </option>
            ))
          )}
        </select>
      </div>

      <div>
        <label htmlFor="bank-account-number" className="label-ui flex items-center gap-1.5">
          <CreditCard size={13} strokeWidth={1.75} aria-hidden="true" />
          <span>Số tài khoản *</span>
        </label>
        <input
          id="bank-account-number"
          type="text"
          value={accountNumber}
          onChange={(e) => setAccountNumber(e.target.value)}
          placeholder="Nhập số tài khoản..."
          className="input-ui font-mono tabular-nums"
          required
        />
      </div>

      <div>
        <label htmlFor="bank-account-name" className="label-ui flex items-center gap-1.5">
          <User size={13} strokeWidth={1.75} aria-hidden="true" />
          <span>Tên chủ tài khoản</span>
        </label>
        <input
          id="bank-account-name"
          type="text"
          value={accountName}
          onChange={(e) => setAccountName(e.target.value.toUpperCase())}
          placeholder="NGUYEN VAN A"
          className="input-ui"
        />
      </div>

      <div className="pt-3 border-t border-[var(--rule)] flex justify-end gap-2">
        <button type="button" onClick={onClose} className="btn-ui btn-ui-secondary">
          Hủy
        </button>
        <button
          type="submit"
          className="btn-ui btn-ui-primary"
          disabled={isLoading || !selectedBankBin || !accountNumber}
        >
          <Save size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>Lưu cấu hình</span>
        </button>
      </div>
    </form>
  );
};

export const BankConfigModal: React.FC<BankConfigModalProps> = ({
  isOpen,
  onClose,
  initialConfig,
  onSave,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Cài đặt tài khoản quỹ chung">
      <BankConfigForm
        key={`${isOpen ? "open" : "closed"}-${initialConfig?.bank_code ?? ""}-${initialConfig?.account_number ?? ""}`}
        initialConfig={initialConfig}
        onClose={onClose}
        onSave={onSave}
      />
    </Modal>
  );
};
