import React from "react";
import * as Icons from "@/components/lg/icons";
import { Avatar, Badge, Button } from "@shared/components/ui";
import type { ID } from "@shared/utils/common";
import type { FundPaymentResponseDto, FundResponseDto } from "../types";

interface FundTransactionRowProps {
  fund: FundResponseDto;
  latestPayment?: FundPaymentResponseDto;
  creatorName: string;
  isAdminOrOwner: boolean;
  onViewPayments: (fund: FundResponseDto) => void;
  onSubmitPayment: (fund: FundResponseDto) => void;
  onDelete: (fundId: ID) => void;
}

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const FundTransactionRowBase: React.FC<FundTransactionRowProps> = ({
  fund,
  latestPayment,
  creatorName,
  isAdminOrOwner,
  onViewPayments,
  onSubmitPayment,
  onDelete,
}) => {
  const isPaymentLocked =
    latestPayment?.status === "PENDING" || latestPayment?.status === "APPROVED";

  const statusMeta =
    latestPayment?.status === "APPROVED"
      ? { label: "Đã đóng", variant: "success" as const }
      : latestPayment?.status === "PENDING"
        ? { label: "Chờ duyệt", variant: "warning" as const }
        : latestPayment?.status === "REJECTED"
          ? { label: "Bị từ chối", variant: "danger" as const }
          : latestPayment
            ? { label: "Đã hủy", variant: "neutral" as const }
            : null;

  const formattedDate = (() => {
    const d = new Date(fund.created_at);
    return Number.isNaN(d.getTime()) ? fund.created_at : dateFormatter.format(d);
  })();

  return (
    <tr>
      <td>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="max-w-xs truncate text-sm font-medium text-ink"
              title={fund.title}
            >
              {fund.title}
            </span>
            {statusMeta && (
              <Badge variant={statusMeta.variant} dot>
                {statusMeta.label}
              </Badge>
            )}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-ink-3">
            <span className="tabular-nums">{formattedDate}</span>
            {fund.description && (
              <span className="max-w-xs truncate" title={fund.description}>
                · {fund.description}
              </span>
            )}
          </div>
        </div>
      </td>

      <td data-align="end" className="whitespace-nowrap">
        <span
          className={`text-sm font-semibold tabular-nums ${
            fund.type === "INCOME" ? "text-success-text" : "text-ink"
          }`}
        >
          {fund.type === "INCOME" ? "+" : "-"}
          {new Intl.NumberFormat("vi-VN").format(fund.amount)} đ
        </span>
      </td>

      <td className="hidden md:table-cell">
        <div className="flex min-w-0 items-center gap-2 text-xs text-ink-2">
          <Avatar name={creatorName} size="xs" />
          <span className="max-w-36 truncate">{creatorName}</span>
        </div>
      </td>

      <td data-align="end" className="whitespace-nowrap">
        <div className="inline-flex items-center justify-end gap-1.5">
          {fund.type === "INCOME" &&
            (isAdminOrOwner ? (
              <Button
                variant="outline"
                size="xs"
                onClick={() => onViewPayments(fund)}
                leftIcon={<Icons.Shield size={13} />}
              >
                Duyệt minh chứng
              </Button>
            ) : (
              <>
                <Button
                  variant="primary"
                  size="xs"
                  disabled={isPaymentLocked}
                  onClick={() => {
                    if (isPaymentLocked) return;
                    onSubmitPayment(fund);
                  }}
                  title={
                    latestPayment?.status === "PENDING"
                      ? "Đang chờ duyệt minh chứng"
                      : latestPayment?.status === "APPROVED"
                        ? "Đã nộp và phê duyệt thành công"
                        : "Nộp minh chứng thanh toán"
                  }
                >
                  Nộp quỹ
                </Button>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => onViewPayments(fund)}
                >
                  Minh chứng
                </Button>
              </>
            ))}

          {isAdminOrOwner && (
            <button
              type="button"
              onClick={() => onDelete(fund.id)}
              aria-label={`Xóa giao dịch ${fund.title}`}
              title="Xóa giao dịch"
              className="cm-hit grid size-7 cursor-pointer place-items-center rounded-md text-ink-3 hover:bg-danger/10 hover:text-danger-text"
            >
              <Icons.Trash size={15} />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
};

export const FundTransactionRow = React.memo(FundTransactionRowBase);
