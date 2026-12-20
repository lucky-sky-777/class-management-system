import React from "react";
import { Award } from "lucide-react";
import { Avatar, EmptyState, Skeleton } from "@shared/components/ui";
import type { ActivitySummary } from "@features/activity/types";
import Rank1 from "@assets/rank1.png";
import Rank2 from "@assets/rank2.png";
import Rank3 from "@assets/rank3.png";

interface SummaryTableProps {
  summaries: ActivitySummary[];
  isLoading: boolean;
}

export const SummaryTable: React.FC<SummaryTableProps> = ({
  summaries,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <div role="status" aria-label="Đang tải thống kê…" className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-12 w-full rounded-[var(--r-md)]" />
        ))}
      </div>
    );
  }

  if (summaries.length === 0) {
    return (
      <EmptyState
        icon={<Award size={22} />}
        title="Chưa có dữ liệu thống kê"
        description="Điểm rèn luyện của thành viên sẽ được tổng hợp sau khi hoạt động hoàn tất."
        className="border-0 py-12"
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="data-table">
        <thead>
          <tr>
            <th className="w-20 text-center">Hạng</th>
            <th>Thành viên</th>
            <th className="text-right w-32">Điểm tích lũy</th>
          </tr>
        </thead>
        <tbody>
          {summaries.map((summary) => (
            <tr key={summary.userId}>
              <td className="text-center tabular-nums">
                {summary.rank === 1 ? (
                  <img
                    src={Rank1}
                    alt="Hạng 1"
                    width={24}
                    height={24}
                    className="w-6 h-6 object-contain mx-auto"
                  />
                ) : summary.rank === 2 ? (
                  <img
                    src={Rank2}
                    alt="Hạng 2"
                    width={24}
                    height={24}
                    className="w-6 h-6 object-contain mx-auto"
                  />
                ) : summary.rank === 3 ? (
                  <img
                    src={Rank3}
                    alt="Hạng 3"
                    width={24}
                    height={24}
                    className="w-6 h-6 object-contain mx-auto"
                  />
                ) : (
                  <span className="text-xs font-semibold text-[var(--ink-3)]">
                    {summary.rank ?? "—"}
                  </span>
                )}
              </td>

              <td className="max-w-[260px]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar
                    src={summary.userAvatarUrl ?? undefined}
                    name={summary.userDisplayName || "Thành viên"}
                    size="sm"
                  />
                  <span className="font-medium text-[var(--ink-1)] truncate">
                    {summary.userDisplayName || "Không rõ"}
                  </span>
                </div>
              </td>

              <td className="font-bold text-[var(--primary)] text-right tabular-nums whitespace-nowrap">
                {new Intl.NumberFormat("vi-VN").format(summary.totalPoint)} đ
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
