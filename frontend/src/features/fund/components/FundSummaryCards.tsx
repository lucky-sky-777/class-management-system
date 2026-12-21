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
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      <div className="p-5 bg-[var(--bg-surface)] border border-[var(--rule)] rounded-2xl flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[var(--ink-3)]">
            Số dư hiện tại
          </span>
          <Wallet size={16} className="text-[var(--ink-3)]" aria-hidden="true" />
        </div>
        <div className="text-[28px] leading-none font-semibold tracking-[-0.02em] tabular-nums text-[var(--ink-1)]">
          {(summary?.balance ?? 0).toLocaleString("vi-VN")}{" "}
          <span className="text-sm font-normal text-[var(--ink-3)]">đ</span>
        </div>
      </div>

      <div className="p-5 bg-[var(--bg-surface)] border border-[var(--rule)] rounded-2xl flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[var(--ink-3)]">
            Tổng thu
          </span>
          <TrendingUp
            size={16}
            className="text-[var(--green-text)]"
            aria-hidden="true"
          />
        </div>
        <div className="text-[24px] leading-none font-semibold tracking-[-0.02em] tabular-nums text-[var(--green-text)]">
          {(summary?.total_income ?? 0).toLocaleString("vi-VN")}{" "}
          <span className="text-sm font-normal text-[var(--ink-3)]">đ</span>
        </div>
      </div>

      <div className="p-5 bg-[var(--bg-surface)] border border-[var(--rule)] rounded-2xl flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[var(--ink-3)]">
            Tổng chi
          </span>
          <TrendingDown
            size={16}
            className="text-[var(--ink-3)]"
            aria-hidden="true"
          />
        </div>
        <div className="text-[24px] leading-none font-semibold tracking-[-0.02em] tabular-nums text-[var(--ink-1)]">
          {(summary?.total_expense ?? 0).toLocaleString("vi-VN")}{" "}
          <span className="text-sm font-normal text-[var(--ink-3)]">đ</span>
        </div>
      </div>
    </div>
  );
};
