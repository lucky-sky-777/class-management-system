import React from "react";
import { MetricStrip } from "@shared/components/ui";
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
    <MetricStrip
      items={[
        {
          id: "balance",
          label: "Số dư hiện tại",
          value: fmtCurrency(summary?.balance),
          hint: "Chênh lệch giữa tổng thu và tổng chi",
          tone: "accent",
        },
        {
          id: "income",
          label: "Tổng thu",
          value: fmtCurrency(summary?.total_income),
          hint: "Tất cả khoản thu đã ghi nhận",
          tone: "success",
        },
        {
          id: "expense",
          label: "Tổng chi",
          value: fmtCurrency(summary?.total_expense),
          hint: "Tất cả khoản chi đã ghi nhận",
        },
      ]}
    />
  );
};
