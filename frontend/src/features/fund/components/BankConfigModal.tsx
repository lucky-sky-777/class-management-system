import React, { useState, useEffect } from "react";
import { Save } from "lucide-react";
import { Modal } from "@shared/components/ui/Modal";
import { Button } from "@shared/components/ui/Button";
import { Input } from "@shared/components/ui/Input";
import { fundAPI } from "../api";
import type { VietQrBankResponseDto, BankConfig } from "../types";

interface BankConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialConfig: BankConfig | null;
  onSave: (config: BankConfig) => void;
}

const BankConfigForm: React.FC<Omit<BankConfigModalProps, "isOpen">> = ({
  onClose,
  initialConfig,
  onSave,
}) => {
  const [banks, setBanks] = useState<VietQrBankResponseDto[]>([]);
  const [selectedBankBin, setSelectedBankBin] = useState(
    initialConfig?.bank_code ?? "",
  );
  const [accountNumber, setAccountNumber] = useState(
    initialConfig?.account_number ?? "",
  );
  const [accountName, setAccountName] = useState(
    initialConfig?.account_name ?? "",
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fundAPI
      .getBanks()
      .then((res) => {
        if (!active) return;
        if (res.success) {
          setBanks(res.data);
          if (res.data.length > 0 && !initialConfig) {
            setSelectedBankBin(res.data[0].bin);
          }
        }
      })
      .catch((err) => {
        console.error("Lỗi tải danh sách ngân hàng", err);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialConfig]);

  const handleSave = (e?: React.FormEvent) => {
    e?.preventDefault();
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
      isOpen
      onClose={onClose}
      title="Cài đặt tài khoản quỹ chung"
      description="Tài khoản nhận tiền mặc định cho các khoản thu của lớp."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Hủy bỏ
          </Button>
          <Button
            variant="accent"
            size="sm"
            onClick={() => handleSave()}
            disabled={isLoading || !selectedBankBin || !accountNumber}
          >
            <Save size={14} aria-hidden="true" />
            <span>Lưu cấu hình</span>
          </Button>
        </>
      }
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="bank-select"
            className="text-[13px] font-medium text-[var(--ink-1)]"
          >
            Ngân hàng thụ hưởng *
          </label>
          <select
            id="bank-select"
            value={selectedBankBin}
            onChange={(e) => setSelectedBankBin(e.target.value)}
            className="w-full min-h-[40px] px-3 rounded-[10px] bg-[var(--bg-surface)] text-base sm:text-sm text-[var(--ink-1)] border border-[var(--rule-md)] focus:border-[var(--primary-text)] outline-none transition-colors"
            required
            disabled={isLoading}
          >
            {isLoading && banks.length === 0 ? (
              <option>Đang tải danh sách ngân hàng…</option>
            ) : (
              banks.map((b) => (
                <option key={b.id} value={b.bin}>
                  {b.shortName || b.short_name} - {b.name}
                </option>
              ))
            )}
          </select>
        </div>

        <Input
          label="Số tài khoản *"
          value={accountNumber}
          onChange={(e) => setAccountNumber(e.target.value)}
          placeholder="Nhập số tài khoản…"
          required
        />

        <Input
          label="Tên chủ tài khoản"
          value={accountName}
          onChange={(e) => setAccountName(e.target.value.toUpperCase())}
          placeholder="VD: NGUYEN VAN A"
        />
      </form>
    </Modal>
  );
};

export const BankConfigModal: React.FC<BankConfigModalProps> = ({
  isOpen,
  initialConfig,
  ...rest
}) => {
  if (!isOpen) return null;
  return (
    <BankConfigForm
      key={initialConfig?.account_number ?? "new"}
      initialConfig={initialConfig}
      {...rest}
    />
  );
};
