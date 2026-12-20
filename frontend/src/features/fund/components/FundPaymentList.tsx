import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle, XCircle, Clock, ExternalLink, ShieldCheck } from "lucide-react";
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  LoadingState,
  Modal,
} from "@shared/components/ui";
import type { ID } from "@shared/utils/common";
import { useFundPayment } from "../hooks/useFund";
import type { FundPaymentStatus } from "../types";
import { useAuth } from "@features/auth";

interface FundPaymentListProps {
  isOpen: boolean;
  onClose: () => void;
  fundId: ID;
  classId: ID;
  fundTitle: string;
  fundDescription: string;
  isAdminOrOwner: boolean;
  onPaymentUpdated?: () => void;
}

const dateTimeFmt = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export const FundPaymentList: React.FC<FundPaymentListProps> = ({
  isOpen,
  onClose,
  fundId,
  classId,
  fundTitle,
  fundDescription,
  isAdminOrOwner,
  onPaymentUpdated,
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

  const runAction = async (
    paymentId: ID,
    action: "approve" | "reject" | "cancel",
    fn: () => Promise<unknown>,
  ) => {
    setProcessingId(paymentId);
    setProcessingAction(action);
    try {
      await fn();
      onPaymentUpdated?.();
    } finally {
      setProcessingId(null);
      setProcessingAction(null);
    }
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

    if (isAdminOrOwner) return sorted;
    return sorted.filter(
      (p) => String(p.creator_user_id) === String(user?.id),
    );
  }, [payments, fundId, isAdminOrOwner, user?.id]);

  const renderStatus = (status: FundPaymentStatus) => {
    switch (status) {
      case "APPROVED":
        return (
          <Badge variant="success">
            <CheckCircle className="w-3 h-3" aria-hidden="true" />
            Đã duyệt
          </Badge>
        );
      case "REJECTED":
        return (
          <Badge variant="danger">
            <XCircle className="w-3 h-3" aria-hidden="true" />
            Từ chối
          </Badge>
        );
      case "CANCELLED":
        return <Badge variant="neutral">Đã hủy</Badge>;
      case "PENDING":
      default:
        return (
          <Badge variant="warning">
            <Clock className="w-3 h-3" aria-hidden="true" />
            Chờ duyệt
          </Badge>
        );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      mobileSheet
      title={
        <span className="inline-flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[var(--primary)]" aria-hidden="true" />
          <span>Danh sách nộp minh chứng</span>
        </span>
      }
    >
      <div className="space-y-4">
        <div className="p-3.5 bg-[var(--bg-surface-2)] rounded-[var(--r-lg)] border border-[var(--rule)] space-y-1">
          <p className="text-xs font-medium text-[var(--ink-3)]">Khoản thu</p>
          <p className="text-sm font-bold text-[var(--ink-1)]">{fundTitle}</p>
          {fundDescription && (
            <p className="text-xs text-[var(--ink-2)] pt-1">{fundDescription}</p>
          )}
        </div>

        {isLoading && fundPayments.length === 0 ? (
          <LoadingState size="sm" label="Đang tải minh chứng…" />
        ) : fundPayments.length === 0 ? (
          <EmptyState
            title="Chưa có minh chứng nào"
            description="Chưa có thành viên nào nộp minh chứng cho khoản thu này."
            className="py-10"
          />
        ) : (
          <div className="space-y-3">
            {fundPayments.map((payment) => {
              const formattedTime = (() => {
                const d = new Date(payment.created_at);
                return Number.isNaN(d.getTime())
                  ? payment.created_at
                  : dateTimeFmt.format(d);
              })();

              return (
                <div
                  key={payment.id}
                  className="border border-[var(--rule)] rounded-[var(--r-xl)] p-4 bg-[var(--bg-surface-2)]/40 space-y-3"
                >
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <Avatar
                        src={payment.creator_avatar_url ?? undefined}
                        name={payment.creator_display_name || "Thành viên"}
                        size="md"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-sm text-[var(--ink-1)] truncate">
                          {payment.creator_display_name}
                        </p>
                        <p className="text-xs text-[var(--ink-3)] tabular-nums">
                          {formattedTime}
                        </p>
                        {payment.actor_display_name && (
                          <p className="text-xs text-[var(--ink-3)] mt-0.5">
                            Xử lý bởi {payment.actor_display_name}
                          </p>
                        )}
                      </div>
                    </div>
                    {renderStatus(payment.status)}
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-[var(--r-md)] border border-[var(--rule)] bg-[var(--bg-surface)] px-3 py-2">
                    <span className="text-xs font-medium text-[var(--ink-2)]">
                      Ảnh minh chứng
                    </span>
                    <a
                      href={payment.proof_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Mở ảnh</span>
                    </a>
                  </div>

                  {payment.status === "PENDING" && (
                    <div className="flex justify-end gap-2 pt-2 border-t border-[var(--rule)]">
                      {isAdminOrOwner ? (
                        <>
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={processingId !== null}
                            isLoading={
                              processingId === payment.id &&
                              processingAction === "reject"
                            }
                            loadingText="Đang từ chối…"
                            onClick={() =>
                              runAction(payment.id, "reject", () =>
                                rejectPayment(fundId, payment.id),
                              )
                            }
                          >
                            Từ chối
                          </Button>
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={processingId !== null}
                            isLoading={
                              processingId === payment.id &&
                              processingAction === "approve"
                            }
                            loadingText="Đang duyệt…"
                            onClick={() =>
                              runAction(payment.id, "approve", () =>
                                approvePayment(fundId, payment.id),
                              )
                            }
                          >
                            Phê duyệt
                          </Button>
                        </>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={processingId !== null}
                          isLoading={
                            processingId === payment.id &&
                            processingAction === "cancel"
                          }
                          loadingText="Đang hủy…"
                          onClick={() =>
                            runAction(payment.id, "cancel", () =>
                              cancelPayment(fundId, payment.id),
                            )
                          }
                        >
                          Hủy nộp minh chứng
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
};
