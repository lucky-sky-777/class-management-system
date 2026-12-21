import React from "react";
import { TrendingDown, TrendingUp, Wallet } from "lucide-react";
import type { FundSummaryResponseDto } from "../types";

interface FundSummaryCardsProps {
  summary: FundSummaryResponseDto | null;
}

export const FundSummaryCards: React.FC<FundSummaryCardsProps> = ({
  summary,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
      <div className="p-5 surface-card flex flex-col justify-between">
        <div className="flex items-center gap-2 text-[12px] font-medium text-[var(--ink-2)]">
          <Wallet size={15} strokeWidth={1.75} className="text-[var(--accent-text)]" aria-hidden="true" />
          <span>Số dư hiện tại</span>
        </div>
        <div className="text-[28px] font-semibold tabular-nums text-[var(--ink-1)] tracking-[-0.02em] mt-4 flex items-baseline gap-1">
          <span>
            {summary?.balance ? summary.balance.toLocaleString("vi-VN") : "0"}
          </span>
          <span className="text-[15px] font-medium text-[var(--ink-3)]">đ</span>
        </div>
      </div>

      <div className="p-5 surface-card flex flex-col justify-between">
        <div className="flex items-center gap-2 text-[12px] font-medium text-[var(--ink-2)]">
          <TrendingUp size={15} strokeWidth={1.75} className="text-[var(--green-text)]" aria-hidden="true" />
          <span>Tổng thu</span>
        </div>
        <div className="text-[24px] font-semibold tabular-nums text-[var(--green-text)] tracking-[-0.02em] mt-4 flex items-baseline gap-1">
          <span>
            {summary?.total_income
              ? summary.total_income.toLocaleString("vi-VN")
              : "0"}
          </span>
          <span className="text-[14px] font-medium">đ</span>
        </div>
      </div>

      <div className="p-5 surface-card flex flex-col justify-between">
        <div className="flex items-center gap-2 text-[12px] font-medium text-[var(--ink-2)]">
          <TrendingDown size={15} strokeWidth={1.75} className="text-[var(--ink-3)]" aria-hidden="true" />
          <span>Tổng chi</span>
        </div>
        <div className="text-[24px] font-semibold tabular-nums text-[var(--ink-1)] tracking-[-0.02em] mt-4 flex items-baseline gap-1">
          <span>
            {summary?.total_expense
              ? summary.total_expense.toLocaleString("vi-VN")
              : "0"}
          </span>
          <span className="text-[14px] font-medium text-[var(--ink-3)]">đ</span>
        </div>
      </div>
    </div>
  );
};
