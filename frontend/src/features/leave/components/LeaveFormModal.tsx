import React, { useState } from "react";
import { Button, Icons, UIInput } from "@/components/lg";
import { Modal } from "@shared/components/ui/Modal";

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

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Tạo đơn xin nghỉ phép"
      footer={
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="ui"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            form="leave-form"
            variant="accent"
            size="ui"
            disabled={isSubmitting || !reason || !fromDate || !toDate}
          >
            {isSubmitting ? "Đang gửi..." : "Gửi đơn xin nghỉ"}
          </Button>
        </div>
      }
    >
      <form id="leave-form" onSubmit={handleFormSubmit} className="flex flex-col gap-4">
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-ui-control bg-danger/10 px-3 py-2.5 text-ui-callout text-danger-text"
          >
            <Icons.Warning size={16} className="mt-0.5 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="flex items-start gap-2 rounded-ui-control bg-warning/10 px-3 py-2.5 text-ui-callout text-warning-text">
          <Icons.Info size={16} className="mt-0.5 shrink-0" />
          <span>
            Đơn xin nghỉ phép sau khi được phê duyệt sẽ tự động cập nhật vào hệ thống điểm
            danh của lớp.
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="leave-reason" className="text-ui-subhead text-ink-2">
            Lý do nghỉ phép
          </label>
          <textarea
            id="leave-reason"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Nhập lý do chi tiết..."
            rows={3}
            disabled={isSubmitting}
            className="w-full resize-none rounded-ui-control border border-transparent bg-ink/[0.05] px-3 py-2 text-ui-body text-ink outline-none placeholder:text-ink-3 focus:border-accent-strong focus:bg-surface focus:ring-2 focus:ring-accent/20"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="leave-from" className="text-ui-subhead text-ink-2">
              Từ ngày
            </label>
            <UIInput
              id="leave-from"
              type="date"
              required
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              disabled={isSubmitting}
              min={new Date().toISOString().split("T")[0]}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="leave-to" className="text-ui-subhead text-ink-2">
              Đến ngày
            </label>
            <UIInput
              id="leave-to"
              type="date"
              required
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              disabled={isSubmitting}
              min={fromDate || new Date().toISOString().split("T")[0]}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="leave-proof" className="text-ui-subhead text-ink-2">
            Link minh chứng (nếu có)
          </label>
          <UIInput
            id="leave-proof"
            type="url"
            value={proofUrl}
            onChange={(e) => setProofUrl(e.target.value)}
            placeholder="https://drive.google.com/..."
            disabled={isSubmitting}
            icon={<Icons.LinkIcon size={16} />}
          />
        </div>
      </form>
    </Modal>
  );
};
