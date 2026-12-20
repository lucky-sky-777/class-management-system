import React from "react";
import { Metric } from "@/components/lg";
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
    <div className="grid grid-cols-1 gap-app-gap sm:grid-cols-3">
      <Metric
        label="Số dư hiện tại"
        value={fmtCurrency(summary?.balance)}
        hint="Chênh lệch giữa tổng thu và tổng chi"
      />
      <Metric
        label="Tổng thu"
        value={fmtCurrency(summary?.total_income)}
        hint="Tất cả khoản thu đã ghi nhận"
      />
      <Metric
        label="Tổng chi"
        value={fmtCurrency(summary?.total_expense)}
        hint="Tất cả khoản chi đã ghi nhận"
      />
    </div>
  );
};
