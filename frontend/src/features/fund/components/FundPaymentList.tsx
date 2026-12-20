import React, { useEffect, useMemo, useState } from "react";
import { Badge, Button, EmptyState, Icons } from "@/components/lg";
import { Modal } from "@shared/components/ui/Modal";
import { Avatar } from "@shared/components/ui/Avatar";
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

  const handleApprove = async (paymentId: ID) => {
    setProcessingId(paymentId);
    await approvePayment(fundId, paymentId);
    setProcessingId(null);
  };

  const handleReject = async (paymentId: ID) => {
    setProcessingId(paymentId);
    await rejectPayment(fundId, paymentId);
    setProcessingId(null);
  };

  const handleCancel = async (paymentId: ID) => {
    setProcessingId(paymentId);
    await cancelPayment(fundId, paymentId);
    setProcessingId(null);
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

  const renderStatusBadge = (status: FundPaymentStatus) => {
    switch (status) {
      case "APPROVED":
        return <Badge tone="success">Đã duyệt</Badge>;
      case "REJECTED":
        return <Badge tone="danger">Từ chối</Badge>;
      case "CANCELLED":
        return <Badge tone="neutral">Đã hủy</Badge>;
      case "PENDING":
      default:
        return <Badge tone="warning">Chờ duyệt</Badge>;
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Danh sách nộp minh chứng">
      <div className="flex flex-col gap-4">
        <div className="rounded-ui-control bg-surface-2 p-3">
          <p className="text-ui-caption text-ink-2">Khoản thu</p>
          <p className="text-ui-headline text-ink">{fundTitle}</p>
          {fundDescription && (
            <p className="mt-1 text-ui-callout text-ink-2">{fundDescription}</p>
          )}
        </div>

        {isLoading && fundPayments.length === 0 ? (
          <div className="flex justify-center py-8">
            <div className="size-6 animate-spin rounded-pill border-2 border-hairline-strong border-t-accent-strong" />
          </div>
        ) : fundPayments.length === 0 ? (
          <EmptyState
            icon={<Icons.Inbox size={20} />}
            title="Chưa có minh chứng"
            body="Chưa có thành viên nào nộp minh chứng cho khoản thu này."
          />
        ) : (
          <div className="max-h-[55dvh] divide-y divide-hairline overflow-y-auto">
            {fundPayments.map((payment) => (
              <div key={payment.id} className="flex flex-col gap-3 py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar
                      src={payment.creator_avatar_url ?? undefined}
                      name={payment.creator_display_name || "U"}
                      size="sm"
                    />
                    <div>
                      <p className="text-ui-headline text-ink">
                        {payment.creator_display_name}
                      </p>
                      <p className="text-ui-caption tabular-nums text-ink-2">
                        {new Date(payment.created_at).toLocaleString("vi-VN")}
                        {payment.actor_display_name
                          ? ` · Xử lý bởi ${payment.actor_display_name}`
                          : ""}
                      </p>
                    </div>
                  </div>
                  {renderStatusBadge(payment.status)}
                </div>

                <div className="flex items-center justify-between gap-3 rounded-ui-control bg-surface-2/60 px-3 py-2">
                  <span className="text-ui-callout text-ink-2">Ảnh minh chứng</span>
                  <a
                    href={payment.proof_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-ui-subhead font-medium text-accent-strong hover:underline"
                  >
                    Mở ảnh
                    <Icons.ArrowUpRight size={12} />
                  </a>
                </div>

                {payment.status === "PENDING" && (
                  <div className="flex justify-end gap-2">
                    {isAdminOrOwner ? (
                      <>
                        <Button
                          type="button"
                          variant="secondary"
                          size="xs"
                          onClick={() => handleReject(payment.id)}
                          disabled={processingId !== null}
                          className="text-danger-text"
                        >
                          Từ chối
                        </Button>
                        <Button
                          type="button"
                          variant="accent"
                          size="xs"
                          onClick={() => handleApprove(payment.id)}
                          disabled={processingId !== null}
                        >
                          Phê duyệt
                        </Button>
                      </>
                    ) : (
                      <Button
                        type="button"
                        variant="secondary"
                        size="xs"
                        onClick={() => handleCancel(payment.id)}
                        disabled={processingId !== null}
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
