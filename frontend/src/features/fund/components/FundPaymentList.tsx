import React, { useEffect, useMemo, useState } from "react";
import { Modal } from "@shared/components/ui/Modal";
import {
  CheckCircle,
  XCircle,
  Clock,
  ExternalLink,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import type { ID } from "@shared/utils/common";
import { useFundPayment } from "../hooks/useFund";
import type { FundPaymentStatus } from "../types";
import { useAuth } from "@features/auth";
import { Avatar } from "@shared/components/ui/Avatar";
import { Button } from "@shared/components/Button";

interface FundPaymentListProps {
  isOpen: boolean;
  onClose: () => void;
  fundId: ID;
  classId: ID;
  fundTitle: string;
  fundDescription: string;
  isAdminOrOwner: boolean;
}

export const FundPaymentList: React.FC<FundPaymentListProps> = ({
  isOpen,
  onClose,
  fundId,
  classId,
  fundTitle,
  fundDescription,
  isAdminOrOwner,
}) => {
  const { user } = useAuth();
  const {
    payments,
    fetchPayments,
    isLoading,
    approvePayment,
    rejectPayment,
    cancelPayment,
  } = useFundPayment(classId);

  const [processingId, setProcessingId] = useState<ID | null>(null);
  const [processingAction, setProcessingAction] = useState<
    "approve" | "reject" | "cancel" | null
  >(null);

  const handleApprove = async (paymentId: ID) => {
    setProcessingId(paymentId);
    setProcessingAction("approve");
    await approvePayment(fundId, paymentId);
    setProcessingId(null);
    setProcessingAction(null);
  };

  const handleReject = async (paymentId: ID) => {
    setProcessingId(paymentId);
    setProcessingAction("reject");
    await rejectPayment(fundId, paymentId);
    setProcessingId(null);
    setProcessingAction(null);
  };

  const handleCancel = async (paymentId: ID) => {
    setProcessingId(paymentId);
    setProcessingAction("cancel");
    await cancelPayment(fundId, paymentId);
    setProcessingId(null);
    setProcessingAction(null);
  };

  useEffect(() => {
    if (isOpen && fundId) {
      fetchPayments(fundId);
    }
  }, [isOpen, fundId, fetchPayments]);

  const fundPayments = useMemo(() => {
    const rawPayments = payments[fundId] || [];
    const sorted = rawPayments
      .slice()
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );

    if (isAdminOrOwner) {
      return sorted;
    }
    return sorted.filter((p) => p.creator_user_id === user?.id);
  }, [payments, fundId, isAdminOrOwner, user?.id]);

  const getStatusBadge = (status: FundPaymentStatus) => {
    switch (status) {
      case "APPROVED":
        return (
          <span className="pill pill-green text-[11px]">
            <CheckCircle className="w-3 h-3" aria-hidden="true" /> Đã duyệt
          </span>
        );
      case "REJECTED":
        return (
          <span className="pill pill-red text-[11px]">
            <XCircle className="w-3 h-3" aria-hidden="true" /> Từ chối
          </span>
        );
      case "CANCELLED":
        return (
          <span className="pill bg-[var(--bg-surface-2)] text-[var(--ink-3)] border-[var(--rule)] text-[11px]">
            Đã hủy
          </span>
        );
      case "PENDING":
      default:
        return (
          <span className="pill pill-amber text-[11px]">
            <Clock className="w-3 h-3" aria-hidden="true" /> Chờ duyệt
          </span>
        );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={
        <span className="flex items-center gap-2">
          <ShieldCheck
            className="w-5 h-5 text-[var(--primary)]"
            aria-hidden="true"
          />
          <span>Danh sách nộp minh chứng</span>
        </span>
      }
    >
      <div className="space-y-4">
        <div className="p-3.5 bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-lg)] space-y-1">
          <p className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-wider">
            Khoản thu
          </p>
          <p className="text-sm font-semibold text-[var(--ink-1)]">
            {fundTitle}
          </p>
          {fundDescription && (
            <p className="text-xs text-[var(--ink-2)]">{fundDescription}</p>
          )}
        </div>

        {isLoading && fundPayments.length === 0 ? (
          <div className="flex justify-center p-8">
            <Loader2 className="w-7 h-7 animate-spin text-[var(--primary)]" />
          </div>
        ) : fundPayments.length === 0 ? (
          <div className="text-center p-8 text-sm text-[var(--ink-3)] bg-[var(--bg-surface-2)] rounded-[var(--r-lg)] border border-dashed border-[var(--rule-md)]">
            Chưa có thành viên nào nộp minh chứng.
          </div>
        ) : (
          <div className="space-y-3 max-h-[55dvh] overflow-y-auto overscroll-contain pr-1">
            {fundPayments.map((payment) => (
              <div
                key={payment.id}
                className="border border-[var(--rule)] rounded-[var(--r-xl)] p-4 bg-[var(--bg-surface)] space-y-3"
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar
                      src={payment.creator_avatar_url}
                      name={payment.creator_display_name}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[var(--ink-1)] truncate">
                        {payment.creator_display_name}
                      </p>
                      <p className="text-xs text-[var(--ink-3)] tabular-nums">
                        {new Date(payment.created_at).toLocaleString("vi-VN")}
                      </p>
                      {payment.actor_display_name && (
                        <p className="text-xs text-[var(--ink-3)] mt-0.5">
                          Xử lý bởi {payment.actor_display_name}
                        </p>
                      )}
                    </div>
                  </div>
                  {getStatusBadge(payment.status)}
                </div>

                <div className="flex items-center justify-between gap-3 rounded-[var(--r-lg)] border border-[var(--rule)] bg-[var(--bg-surface-2)] px-3.5 py-2.5">
                  <span className="text-xs font-medium text-[var(--ink-2)]">
                    Ảnh minh chứng thanh toán
                  </span>
                  <a
                    href={payment.proof_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary-text)] hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    Mở ảnh
                  </a>
                </div>

                {payment.status === "PENDING" && (
                  <div className="flex justify-end gap-2 pt-2 border-t border-[var(--rule)]">
                    {isAdminOrOwner ? (
                      <>
                        <Button
                          variant="danger"
                          size="sm"
                          isLoading={
                            processingId === payment.id &&
                            processingAction === "reject"
                          }
                          disabled={processingId !== null}
                          onClick={() => handleReject(payment.id)}
                        >
                          Từ chối
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          isLoading={
                            processingId === payment.id &&
                            processingAction === "approve"
                          }
                          disabled={processingId !== null}
                          onClick={() => handleApprove(payment.id)}
                        >
                          Phê duyệt
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        isLoading={
                          processingId === payment.id &&
                          processingAction === "cancel"
                        }
                        disabled={processingId !== null}
                        onClick={() => handleCancel(payment.id)}
                      >
                        Hủy nộp minh chứng
                      </Button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
};
