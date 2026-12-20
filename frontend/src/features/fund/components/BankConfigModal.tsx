import React, { useState, useEffect } from "react";
import { Building2, Save } from "lucide-react";
import { Button, FormField, Input, Modal, Select } from "@shared/components/ui";
import { fundAPI } from "../api";
import type { VietQrBankResponseDto, BankConfig } from "../types";

interface BankConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialConfig: BankConfig | null;
  onSave: (config: BankConfig) => void | Promise<void>;
}

export const BankConfigModal: React.FC<BankConfigModalProps> = ({
  isOpen,
  onClose,
  initialConfig,
  onSave,
}) => {
  if (!isOpen) return null;
  return (
    <BankConfigModalContent
      key={initialConfig?.account_number ?? "new"}
      isOpen={isOpen}
      onClose={onClose}
      initialConfig={initialConfig}
      onSave={onSave}
    />
  );
};

const BankConfigModalContent: React.FC<BankConfigModalProps> = ({
  isOpen,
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
  const [isSaving, setIsSaving] = useState(false);
  const [fetchError, setFetchError] = useState("");

  useEffect(() => {
    let cancelled = false;

    fundAPI
      .getBanks()
      .then((res) => {
        if (cancelled) return;
        if (res.success) {
          setBanks(res.data);
          setFetchError("");
          if (res.data.length > 0 && !initialConfig) {
            setSelectedBankBin((prev) => prev || res.data[0].bin);
          }
        } else {
          setFetchError("Không thể tải danh sách ngân hàng.");
        }
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Lỗi tải danh sách ngân hàng:", err);
        setFetchError("Lỗi kết nối khi tải danh sách ngân hàng.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [initialConfig]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBankBin || !accountNumber.trim()) return;

    setIsSaving(true);
    try {
      await Promise.resolve(
        onSave({
          bank_code: selectedBankBin,
          account_number: accountNumber.trim(),
          account_name: accountName.trim().toUpperCase(),
        }),
      );
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSaving ? () => {} : onClose}
      closeOnBackdrop={!isSaving}
      size="md"
      mobileSheet
      title={
        <span className="inline-flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[var(--primary)]" aria-hidden="true" />
          <span>Cài đặt tài khoản ngân hàng</span>
        </span>
      }
      subtitle="Dùng làm tài khoản nhận tiền mặc định cho các khoản thu của lớp."
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Hủy
          </Button>
          <Button
            type="submit"
            form="bank-config-form"
            variant="primary"
            isLoading={isSaving}
            loadingText="Đang lưu…"
            disabled={isLoading || !selectedBankBin || !accountNumber.trim()}
            leftIcon={<Save size={15} aria-hidden="true" />}
          >
            Lưu cấu hình
          </Button>
        </div>
      }
    >
      <form id="bank-config-form" onSubmit={handleSave} className="space-y-4">
        {fetchError && (
          <div role="alert" className="alert alert-danger text-xs font-medium">
            {fetchError}
          </div>
        )}

        <FormField label="Ngân hàng thụ hưởng" required>
          {(fieldProps) => (
            <Select
              {...fieldProps}
              value={selectedBankBin}
              onChange={(e) => setSelectedBankBin(e.target.value)}
              required
              disabled={isLoading || isSaving}
            >
              {isLoading && banks.length === 0 ? (
                <option value="">Đang tải danh sách ngân hàng…</option>
              ) : (
                banks.map((b) => (
                  <option key={b.id} value={b.bin}>
                    {b.shortName || b.short_name} — {b.name}
                  </option>
                ))
              )}
            </Select>
          )}
        </FormField>

        <FormField label="Số tài khoản" required>
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="text"
              inputMode="numeric"
              spellCheck={false}
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="Nhập số tài khoản…"
              required
              disabled={isSaving}
              className="tabular-nums font-mono"
            />
          )}
        </FormField>

        <FormField label="Tên chủ tài khoản">
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="text"
              value={accountName}
              onChange={(e) => setAccountName(e.target.value.toUpperCase())}
              placeholder="VÍ DỤ: NGUYEN VAN A"
              disabled={isSaving}
            />
          )}
        </FormField>
      </form>
    </Modal>
  );
};
