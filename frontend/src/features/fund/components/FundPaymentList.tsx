import React, { useEffect, useMemo, useState } from "react";
import { Icons } from "@shared/components/icons";
import {
  Avatar,
  Badge,
  Button,
  Drawer,
  EmptyState,
  LoadingState,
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
          <Badge variant="success" dot>
            Đã duyệt
          </Badge>
        );
      case "REJECTED":
        return (
          <Badge variant="danger" dot>
            Từ chối
          </Badge>
        );
      case "CANCELLED":
        return <Badge variant="neutral">Đã hủy</Badge>;
      case "PENDING":
      default:
        return (
          <Badge variant="warning" dot>
            Chờ duyệt
          </Badge>
        );
    }
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      title="Minh chứng nộp quỹ"
      subtitle={fundTitle}
    >
      <div className="space-y-4">
        <div className="space-y-1 rounded-ui-card border border-hairline bg-canvas-subtle p-3.5">
          <p className="text-[11px] font-medium text-ink-3 uppercase">Khoản thu</p>
          <p className="text-sm font-semibold text-ink">{fundTitle}</p>
          {fundDescription && (
            <p className="pt-0.5 text-xs text-ink-2">{fundDescription}</p>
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
                  className="space-y-3 rounded-ui-card border border-hairline bg-surface p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <Avatar
                        src={payment.creator_avatar_url ?? undefined}
                        name={payment.creator_display_name || "Thành viên"}
                        size="md"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">
                          {payment.creator_display_name}
                        </p>
                        <p className="text-xs tabular-nums text-ink-2">
                          {formattedTime}
                        </p>
                        {payment.actor_display_name && (
                          <p className="mt-0.5 text-xs text-ink-2">
                            Xử lý bởi {payment.actor_display_name}
                          </p>
                        )}
                      </div>
                    </div>
                    {renderStatus(payment.status)}
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-ui-control border border-hairline bg-canvas-subtle px-3 py-2">
                    <span className="text-xs font-medium text-ink-2">
                      Ảnh minh chứng
                    </span>
                    <a
                      href={payment.proof_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-accent-strong hover:underline"
                    >
                      <Icons.ArrowUpRight size={13} />
                      <span>Mở ảnh</span>
                    </a>
                  </div>

                  {payment.status === "PENDING" && (
                    <div className="flex justify-end gap-2 border-t border-hairline pt-2.5">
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
    </Drawer>
  );
};
