import React from "react";
import { Icons } from "@shared/components/icons";
import { StatCard } from "@shared/components/ui";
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
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <StatCard
        label="Số dư hiện tại"
        value={fmtCurrency(summary?.balance)}
        hint="Chênh lệch giữa tổng thu và tổng chi"
        tone="accent"
        icon={<Icons.Wallet size={18} className="text-accent-strong" />}
      />
      <StatCard
        label="Tổng thu"
        value={fmtCurrency(summary?.total_income)}
        hint="Tất cả khoản thu đã ghi nhận"
        tone="success"
        icon={<Icons.TrendingUp size={18} className="text-success-text" />}
      />
      <StatCard
        label="Tổng chi"
        value={fmtCurrency(summary?.total_expense)}
        hint="Tất cả khoản chi đã ghi nhận"
        icon={<Icons.TrendingDown size={18} className="text-ink-3" />}
      />
    </div>
  );
};
