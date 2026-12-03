import React, { useState } from "react";
import { Modal } from "@shared/components/ui/Modal";
import { Button } from "@shared/components/Button";
import { FileText, AlertCircle, CheckCircle2 } from "lucide-react";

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

export const LeaveFormModal: React.FC<LeaveFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
}) => {
  const [reason, setReason] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleClose = () => {
    setSubmitError(null);
    onClose();
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const result = await onSubmit({
      reason,
      from: fromDate,
      to: toDate,
      proof_url: proofUrl || undefined,
    });
    if (result.success) {
      setReason("");
      setFromDate("");
      setToDate("");
      setProofUrl("");
      handleClose();
    } else {
      setSubmitError(result.message || "Đã có lỗi xảy ra");
    }
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="md"
      title={
        <span className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-[var(--primary)]" aria-hidden="true" />
          <span>Tạo đơn xin nghỉ phép</span>
        </span>
      }
    >
      <form onSubmit={handleFormSubmit} className="space-y-4">
        {submitError && (
          <div role="alert" className="alert alert-danger items-start">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs font-medium text-[var(--red-text)]">
              {submitError}
            </p>
          </div>
        )}

        <div className="alert alert-warning items-start">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs text-[var(--amber-text)] leading-relaxed">
            Đơn xin nghỉ phép sau khi được phê duyệt sẽ tự động cập nhật vào hệ
            thống điểm danh của lớp.
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="leave-reason" className="input-label">
            Lý do nghỉ phép *
          </label>
          <div className="input-field">
            <textarea
              id="leave-reason"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Nhập lý do chi tiết…"
              rows={3}
              disabled={isSubmitting}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="leave-from" className="input-label">
              Từ ngày *
            </label>
            <div className="input-field">
              <input
                id="leave-from"
                type="date"
                required
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                disabled={isSubmitting}
                min={today}
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="leave-to" className="input-label">
              Đến ngày *
            </label>
            <div className="input-field">
              <input
                id="leave-to"
                type="date"
                required
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                disabled={isSubmitting}
                min={fromDate || today}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="leave-proof" className="input-label">
            Link minh chứng (nếu có)
          </label>
          <div className="input-field">
            <input
              id="leave-proof"
              type="url"
              value={proofUrl}
              onChange={(e) => setProofUrl(e.target.value)}
              placeholder="https://drive.google.com/…"
              disabled={isSubmitting}
            />
          </div>
          <span className="input-helper">
            Ví dụ: Link ảnh giấy khám bệnh hoặc giấy mời liên quan.
          </span>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            disabled={!reason || !fromDate || !toDate}
            leftIcon={<CheckCircle2 className="w-4 h-4" />}
          >
            {isSubmitting ? "Đang gửi…" : "Gửi đơn xin nghỉ"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
