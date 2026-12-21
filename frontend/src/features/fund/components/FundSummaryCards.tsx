import React from "react";
import type { FundSummaryResponseDto } from "../types";

interface FundSummaryCardsProps {
  summary: FundSummaryResponseDto | null;
}

const fmtCurrency = (val?: number | null) =>
  `${new Intl.NumberFormat("vi-VN").format(val ?? 0)} đ`;

export const FundSummaryCards: React.FC<FundSummaryCardsProps> = ({
  summary,
}) => {
  return (
    <div className="grid grid-cols-1 divide-y divide-hairline overflow-hidden rounded-[10px] border border-hairline bg-surface shadow-elev-1 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      <div className="p-4 sm:p-5">
        <p className="text-xs font-medium text-ink-3">Số dư hiện tại</p>
        <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-ink">
          {fmtCurrency(summary?.balance)}
        </p>
        <p className="mt-1 text-xs text-ink-3">
          Chênh lệch giữa tổng thu và tổng chi
        </p>
      </div>

      <div className="p-4 sm:p-5">
        <p className="text-xs font-medium text-ink-3">Tổng thu</p>
        <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-success-text">
          {fmtCurrency(summary?.total_income)}
        </p>
        <p className="mt-1 text-xs text-ink-3">
          Tất cả khoản thu đã ghi nhận
        </p>
      </div>

      <div className="p-4 sm:p-5">
        <p className="text-xs font-medium text-ink-3">Tổng chi</p>
        <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-ink">
          {fmtCurrency(summary?.total_expense)}
        </p>
        <p className="mt-1 text-xs text-ink-3">
          Tất cả khoản chi đã ghi nhận
        </p>
      </div>
    </div>
  );
};
