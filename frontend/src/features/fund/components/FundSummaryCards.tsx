import React from "react";
import { TrendingDown, TrendingUp, Wallet } from "lucide-react";
import type { FundSummaryResponseDto } from "../types";

interface FundSummaryCardsProps {
  summary: FundSummaryResponseDto | null;
}

const fmtCurrency = (val?: number | null) =>
  new Intl.NumberFormat("vi-VN").format(val ?? 0);

export const FundSummaryCards: React.FC<FundSummaryCardsProps> = ({
  summary,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="sm:col-span-2 p-5 bg-[var(--primary-fill)] border border-[var(--primary-border)] rounded-[var(--r-xl)] flex flex-col justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 bg-[var(--bg-surface)] text-[var(--primary)] rounded-[var(--r-md)] border border-[var(--rule)] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Wallet className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold text-[var(--primary-text)] uppercase tracking-wider">
            Số dư hiện tại
          </span>
        </div>
        <div className="text-2xl sm:text-3xl font-bold tabular-nums text-[var(--primary-text)] tracking-tight mt-5 flex items-baseline gap-1">
          <span>{fmtCurrency(summary?.balance)}</span>
          <span className="text-base font-medium opacity-80">đ</span>
        </div>
      </div>

      <div className="p-5 bg-[var(--green-fill)] border border-[var(--green-border)] rounded-[var(--r-xl)] flex flex-col justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 bg-[var(--bg-surface)] text-[var(--green-text)] rounded-[var(--r-md)] border border-[var(--rule)] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <TrendingUp className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold text-[var(--green-text)] uppercase tracking-wider">
            Tổng thu
          </span>
        </div>
        <div className="text-xl sm:text-2xl font-bold tabular-nums text-[var(--green-text)] tracking-tight mt-5 flex items-baseline gap-1">
          <span>{fmtCurrency(summary?.total_income)}</span>
          <span className="text-sm font-medium opacity-80">đ</span>
        </div>
      </div>

      <div className="p-5 bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] flex flex-col justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 bg-[var(--bg-surface-2)] text-[var(--ink-2)] rounded-[var(--r-md)] border border-[var(--rule)] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <TrendingDown className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold text-[var(--ink-2)] uppercase tracking-wider">
            Tổng chi
          </span>
        </div>
        <div className="text-xl sm:text-2xl font-bold tabular-nums text-[var(--ink-1)] tracking-tight mt-5 flex items-baseline gap-1">
          <span>{fmtCurrency(summary?.total_expense)}</span>
          <span className="text-sm font-medium text-[var(--ink-3)]">đ</span>
        </div>
      </div>
    </div>
  );
};
