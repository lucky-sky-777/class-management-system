import React, { useMemo, useState } from "react";
import { Icons } from "@/components/lg";
import { Button, Drawer, FormField, Input, Textarea } from "@shared/components/ui";

interface LeaveFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    reason: string;
    from: string;
    to: string;
    proof_url?: string;
  }) => Promise<{ success: boolean; message?: string }>;
  isSubmitting: boolean;
}

function getLocalToday(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export const LeaveFormModal: React.FC<LeaveFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
}) => {
  const today = useMemo(() => getLocalToday(), []);
  const [reason, setReason] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleClose = () => {
    if (isSubmitting) return;
    setReason("");
    setFromDate("");
    setToDate("");
    setProofUrl("");
    setSubmitError(null);
    onClose();
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const result = await onSubmit({
      reason: reason.trim(),
      from: fromDate,
      to: toDate,
      proof_url: proofUrl.trim() || undefined,
    });
    if (result.success) {
      setReason("");
      setFromDate("");
      setToDate("");
      setProofUrl("");
      onClose();
    } else {
      setSubmitError(result.message || "Đã có lỗi xảy ra.");
    }
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={handleClose}
      closeOnBackdrop={!isSubmitting}
      size="sm"
      title="Tạo đơn xin nghỉ phép"
      subtitle="Đơn được duyệt sẽ tự động cập nhật vào điểm danh lớp."
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button
            type="submit"
            form="leave-form"
            variant="primary"
            isLoading={isSubmitting}
            loadingText="Đang gửi…"
            disabled={!reason.trim() || !fromDate || !toDate}
          >
            Gửi đơn xin nghỉ
          </Button>
        </div>
      }
    >
      <form id="leave-form" onSubmit={handleFormSubmit} className="space-y-4">
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-ui-control border border-danger/25 bg-danger/8 px-3 py-2.5 text-ui-caption text-danger-text"
          >
            <Icons.AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="flex items-start gap-2 rounded-ui-control border border-warning/25 bg-warning/8 px-3 py-2.5 text-ui-caption text-warning-text">
          <Icons.Warning size={16} className="mt-0.5 shrink-0" />
          <p>
            Vui lòng nêu rõ lý do và kiểm tra khoảng thời gian nghỉ trước khi gửi.
          </p>
        </div>

        <FormField label="Lý do nghỉ phép" required>
          {(fieldProps) => (
            <Textarea
              {...fieldProps}
              rows={4}
              required
              data-autofocus
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ví dụ: Bị ốm, việc gia đình…"
              disabled={isSubmitting}
            />
          )}
        </FormField>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <FormField label="Từ ngày" required>
            {(fieldProps) => (
              <Input
                {...fieldProps}
                type="date"
                required
                min={today}
                value={fromDate}
                onChange={(e) => {
                  const val = e.target.value;
                  setFromDate(val);
                  if (toDate && val && toDate < val) {
                    setToDate(val);
                  }
                }}
                disabled={isSubmitting}
              />
            )}
          </FormField>

          <FormField label="Đến ngày" required>
            {(fieldProps) => (
              <Input
                {...fieldProps}
                type="date"
                required
                min={fromDate || today}
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                disabled={isSubmitting}
              />
            )}
          </FormField>
        </div>

        <FormField
          label="Liên kết minh chứng"
          helper="Không bắt buộc. Ví dụ: ảnh giấy khám bệnh hoặc giấy mời."
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="url"
              inputMode="url"
              spellCheck={false}
              value={proofUrl}
              onChange={(e) => setProofUrl(e.target.value)}
              placeholder="https://example.com/minh-chung"
              disabled={isSubmitting}
            />
          )}
        </FormField>
      </form>
    </Drawer>
  );
};
