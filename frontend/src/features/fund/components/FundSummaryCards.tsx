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
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {/* 1. SỐ DƯ HIỆN TẠI (Chiếm 2 cột) */}
      <div className="md:col-span-2 p-5 bg-[var(--warm-fill)] border border-[var(--warm-border)] rounded-2xl shadow-sm flex flex-col justify-between relative overflow-hidden group">
        <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-300">
          <Wallet size={120} />
        </div>
        <div className="flex items-center gap-2">
          <div className="p-2 bg-surface text-[var(--warm-400)] rounded-xl border border-[var(--rule)] shadow-xs">
            <Wallet className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-[var(--warm-text)] uppercase tracking-wider">
            Số dư hiện tại
          </span>
        </div>
        <div className="text-3xl font-serif font-bold [font-variant-numeric:lining-nums] text-[var(--warm-text)] tracking-tight mt-6 flex items-baseline gap-1">
          <span>
            {summary?.balance ? summary.balance.toLocaleString("vi-VN") : "0"}
          </span>
          <span className="text-lg font-sans font-medium">đ</span>
        </div>
      </div>

      {/* 2. TỔNG THU (Chiếm 1 cột) */}
      <div className="p-5 bg-[var(--green-fill)] border border-[var(--green-border)] rounded-2xl shadow-sm flex flex-col justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-surface text-[var(--green-text)] rounded-xl border border-[var(--rule)] shadow-xs">
            <TrendingUp className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-[var(--green-text)] uppercase tracking-wider">
            Tổng thu
          </span>
        </div>
        <div className="text-2xl font-serif font-bold [font-variant-numeric:lining-nums] text-[var(--green-text)] tracking-tight mt-6 flex items-baseline gap-1">
          <span>
            {summary?.total_income
              ? summary.total_income.toLocaleString("vi-VN")
              : "0"}
          </span>
          <span className="text-base font-sans font-medium">đ</span>
        </div>
      </div>

      {/* 3. TỔNG CHI (Chiếm 1 cột) */}
      <div className="p-5 bg-[var(--bg-surface-2)] border border-[var(--rule-md)] rounded-2xl shadow-sm flex flex-col justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-surface text-[var(--ink-2)] rounded-xl border border-[var(--rule)] shadow-xs">
            <TrendingDown className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-[var(--ink-2)] uppercase tracking-wider">
            Tổng chi
          </span>
        </div>
        <div className="text-2xl font-serif font-bold [font-variant-numeric:lining-nums] text-[var(--ink-1)] tracking-tight mt-6 flex items-baseline gap-1">
          <span>
            {summary?.total_expense
              ? summary.total_expense.toLocaleString("vi-VN")
              : "0"}
          </span>
          <span className="text-base font-sans font-medium">đ</span>
        </div>
      </div>
    </div>
  );
};
