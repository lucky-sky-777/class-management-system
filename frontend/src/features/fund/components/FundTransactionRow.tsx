import React from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  QrCode,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { Avatar, Badge } from "@shared/components/ui";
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
    <tr className="group hover:bg-[var(--bg-surface-2)]/50 transition-[background-color] duration-140 border-b border-[var(--rule)] last:border-0">
      <td className="px-4 sm:px-5 py-3.5 min-w-[200px]">
        <div className="flex items-start sm:items-center gap-3">
          <div
            aria-hidden="true"
            className={`hidden sm:flex w-9 h-9 rounded-[var(--r-md)] items-center justify-center shrink-0 border ${
              fund.type === "INCOME"
                ? "bg-[var(--green-fill)] text-[var(--green-text)] border-[var(--green-border)]"
                : "bg-[var(--primary-fill)] text-[var(--primary-text)] border-[var(--primary-border)]"
            }`}
          >
            {fund.type === "INCOME" ? (
              <ArrowDownLeft className="w-4 h-4" />
            ) : (
              <ArrowUpRight className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 min-w-0 flex-wrap">
              <span
                className="font-semibold text-[var(--ink-1)] text-sm truncate max-w-[260px]"
                title={fund.title}
              >
                {fund.title}
              </span>
              {statusMeta && <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>}
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-0.5 text-xs text-[var(--ink-3)]">
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Calendar className="w-3 h-3" aria-hidden="true" />
                {formattedDate}
              </span>
              {fund.description && (
                <span
                  className="truncate max-w-[220px]"
                  title={fund.description}
                >
                  · {fund.description}
                </span>
              )}
            </div>
          </div>
        </div>
      </td>

      <td className="px-3 sm:px-5 py-3.5 text-right whitespace-nowrap">
        <span
          className={`text-sm sm:text-base font-bold tabular-nums ${
            fund.type === "INCOME"
              ? "text-[var(--green-text)]"
              : "text-[var(--ink-1)]"
          }`}
        >
          {fund.type === "INCOME" ? "+" : "-"}
          {new Intl.NumberFormat("vi-VN").format(fund.amount)}
          <span className="text-xs ml-0.5 font-semibold">đ</span>
        </span>
      </td>

      <td className="px-4 sm:px-5 py-3.5 hidden md:table-cell">
        <div className="flex items-center gap-2 text-xs text-[var(--ink-2)] font-medium min-w-0">
          <Avatar name={creatorName} size="xs" />
          <span className="truncate max-w-[130px]">{creatorName}</span>
        </div>
      </td>

      <td className="px-3 sm:px-5 py-3.5 text-right whitespace-nowrap">
        <div className="inline-flex items-center justify-end gap-1">
          {fund.type === "INCOME" &&
            (isAdminOrOwner ? (
              <button
                type="button"
                onClick={() => onViewPayments(fund)}
                aria-label={`Xem và duyệt minh chứng cho ${fund.title}`}
                title="Xem và duyệt minh chứng"
                className="h-8 w-8 inline-flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--primary)] hover:bg-[var(--primary-fill)] rounded-[var(--r-md)] transition-[background-color,color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    if (isPaymentLocked) return;
                    onSubmitPayment(fund);
                  }}
                  disabled={isPaymentLocked}
                  aria-label={`Nộp minh chứng thanh toán cho ${fund.title}`}
                  title={
                    latestPayment?.status === "PENDING"
                      ? "Đang chờ duyệt minh chứng"
                      : latestPayment?.status === "APPROVED"
                        ? "Đã nộp và phê duyệt thành công"
                        : "Nộp minh chứng thanh toán"
                  }
                  className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-md)] transition-[background-color,color] duration-140 text-[var(--ink-3)] hover:text-[var(--green-text)] hover:bg-[var(--green-fill)] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  <QrCode className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onViewPayments(fund)}
                  aria-label={`Xem minh chứng đã nộp cho ${fund.title}`}
                  title="Xem minh chứng đã nộp"
                  className="h-8 w-8 inline-flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--primary)] hover:bg-[var(--primary-fill)] rounded-[var(--r-md)] transition-[background-color,color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                </button>
              </>
            ))}

          {isAdminOrOwner && (
            <button
              type="button"
              onClick={() => onDelete(fund.id)}
              aria-label={`Xóa giao dịch ${fund.title}`}
              title="Xóa giao dịch"
              className="h-8 w-8 inline-flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] rounded-[var(--r-md)] transition-[background-color,color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
};

export const FundTransactionRow = React.memo(FundTransactionRowBase);
