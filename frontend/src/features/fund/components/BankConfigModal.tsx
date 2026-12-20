import React, { useState, useEffect } from "react";
import { Button, Select, UIInput } from "@/components/lg";
import { Modal } from "@shared/components/ui/Modal";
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

  useEffect(() => {
    if (isOpen) {
      fetchBanks();
      if (initialConfig) {
        setSelectedBankBin(initialConfig.bank_code);
        setAccountNumber(initialConfig.account_number);
        setAccountName(initialConfig.account_name);
      } else {
        setAccountNumber("");
        setAccountName("");
      }
    }
  }, [isOpen, initialConfig]);

  const fetchBanks = async () => {
    setIsLoading(true);
    try {
      const res = await fundAPI.getBanks();
      if (res.success) {
        setBanks(res.data);
        if (res.data.length > 0 && !initialConfig) {
          setSelectedBankBin(res.data[0].bin);
        }
      }
    } catch (err) {
      console.error("Lỗi tải danh sách ngân hàng", err);
    } finally {
      setIsLoading(false);
    }
  };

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
      title="Cài đặt tài khoản quỹ chung"
      footer={
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" size="ui" onClick={onClose}>
            Hủy
          </Button>
          <Button
            type="submit"
            form="bank-config-form"
            variant="accent"
            size="ui"
            disabled={isLoading || !selectedBankBin || !accountNumber}
          >
            Lưu cấu hình
          </Button>
        </div>
      }
    >
      <form id="bank-config-form" onSubmit={handleSave} className="flex flex-col gap-4">
        <p className="text-ui-callout text-ink-2">
          Tài khoản này sẽ được sử dụng làm thông tin nhận tiền mặc định cho các khoản thu
          của lớp.
        </p>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="bank-select" className="text-ui-subhead text-ink-2">
            Ngân hàng thụ hưởng
          </label>
          <Select
            id="bank-select"
            value={selectedBankBin}
            onChange={(e) => setSelectedBankBin(e.target.value)}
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
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="bank-number" className="text-ui-subhead text-ink-2">
            Số tài khoản
          </label>
          <UIInput
            id="bank-number"
            type="text"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            placeholder="Nhập số tài khoản..."
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="bank-owner" className="text-ui-subhead text-ink-2">
            Tên chủ tài khoản
          </label>
          <UIInput
            id="bank-owner"
            type="text"
            value={accountName}
            onChange={(e) => setAccountName(e.target.value.toUpperCase())}
            placeholder="VÍ DỤ: NGUYEN VAN A"
          />
        </div>
      </form>
    </Modal>
  );
};
