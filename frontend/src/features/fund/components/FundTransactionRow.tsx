import React from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  QrCode,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type { ID } from "@shared/utils/common";
import { Avatar } from "@shared/components/ui/Avatar";
import { Badge } from "@shared/components/ui/Badge";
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

export const FundTransactionRow: React.FC<FundTransactionRowProps> = ({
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

  return (
    <tr className="group hover:bg-[var(--bg-surface-2)]/50 transition-colors border-b border-[var(--rule)] last:border-0">
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div
            className={`hidden sm:flex w-8 h-8 rounded-full items-center justify-center shrink-0 ${
              fund.type === "INCOME"
                ? "bg-[var(--green-fill)] text-[var(--green-text)]"
                : "bg-[var(--bg-surface-2)] text-[var(--ink-2)]"
            }`}
            aria-hidden="true"
          >
            {fund.type === "INCOME" ? (
              <ArrowDownLeft size={15} />
            ) : (
              <ArrowUpRight size={15} />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-[var(--ink-1)] text-sm truncate">
                {fund.title}
              </span>
              {latestPayment ? (
                <Badge
                  tone={
                    latestPayment.status === "APPROVED"
                      ? "success"
                      : latestPayment.status === "PENDING"
                        ? "warning"
                        : latestPayment.status === "REJECTED"
                          ? "danger"
                          : "neutral"
                  }
                >
                  {latestPayment.status === "APPROVED"
                    ? "Đã đóng"
                    : latestPayment.status === "PENDING"
                      ? "Chờ duyệt"
                      : latestPayment.status === "REJECTED"
                        ? "Bị từ chối"
                        : "Đã hủy"}
                </Badge>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-0.5 text-xs text-[var(--ink-3)] tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Calendar size={12} aria-hidden="true" />
                {new Date(fund.created_at).toLocaleDateString("vi-VN", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              {fund.description ? (
                <span
                  className="truncate max-w-[200px] sm:max-w-[280px]"
                  title={fund.description}
                >
                  · {fund.description}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </td>

      <td className="px-5 py-3.5 text-right whitespace-nowrap">
        <span
          className={`text-sm font-semibold tabular-nums ${
            fund.type === "INCOME"
              ? "text-[var(--green-text)]"
              : "text-[var(--ink-1)]"
          }`}
        >
          {fund.type === "INCOME" ? "+" : "−"}
          {fund.amount.toLocaleString("vi-VN")} đ
        </span>
      </td>

      <td className="px-5 py-3.5 hidden md:table-cell">
        <div className="flex items-center gap-2 text-xs text-[var(--ink-2)] min-w-0">
          <Avatar name={creatorName} size="xs" />
          <span className="truncate max-w-[140px]">{creatorName}</span>
        </div>
      </td>

      <td className="px-5 py-3.5 text-right">
        <div className="flex items-center justify-end gap-1">
          {fund.type === "INCOME" ? (
            isAdminOrOwner ? (
              <button
                type="button"
                onClick={() => onViewPayments(fund)}
                aria-label={`Xem và duyệt minh chứng cho ${fund.title}`}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
              >
                <ShieldCheck size={15} aria-hidden="true" />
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
                  aria-label={
                    latestPayment?.status === "PENDING"
                      ? `Đang chờ duyệt minh chứng cho ${fund.title}`
                      : latestPayment?.status === "APPROVED"
                        ? `Đã đóng ${fund.title}`
                        : `Nộp minh chứng thanh toán ${fund.title}`
                  }
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-2)] hover:text-[var(--green-text)] hover:bg-[var(--green-fill)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <QrCode size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onViewPayments(fund)}
                  aria-label={`Xem minh chứng đã nộp cho ${fund.title}`}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
                >
                  <ShieldCheck size={15} aria-hidden="true" />
                </button>
              </>
            )
          ) : null}

          {isAdminOrOwner ? (
            <button
              type="button"
              onClick={() => onDelete(fund.id)}
              aria-label={`Xóa giao dịch ${fund.title}`}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-colors"
            >
              <Trash2 size={15} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </td>
    </tr>
  );
};
