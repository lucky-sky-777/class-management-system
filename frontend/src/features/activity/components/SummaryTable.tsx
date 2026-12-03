import React from "react";
import type { ActivitySummary } from "@features/activity/types";
import Rank1 from "@assets/rank1.png";
import Rank2 from "@assets/rank2.png";
import Rank3 from "@assets/rank3.png";
import { Avatar } from "@shared/components/ui/Avatar";
import { BarChart3 } from "lucide-react";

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
      <div className="p-4 space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-12 skeleton rounded-[var(--r-lg)]" />
        ))}
      </div>
    );
  }

  if (summaries.length === 0) {
    return (
      <div className="py-16 text-center space-y-2">
        <BarChart3
          className="w-8 h-8 text-[var(--ink-4)] mx-auto"
          aria-hidden="true"
        />
        <p className="font-semibold text-sm text-[var(--ink-2)]">
          Chưa có dữ liệu thống kê rèn luyện
        </p>
      </div>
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
              <td className="text-center font-mono text-[var(--ink-3)] tabular-nums">
                {summary.rank === 1 ? (
                  <img
                    src={Rank1}
                    alt="Hạng 1"
                    className="w-6 h-6 object-contain mx-auto"
                  />
                ) : summary.rank === 2 ? (
                  <img
                    src={Rank2}
                    alt="Hạng 2"
                    className="w-6 h-6 object-contain mx-auto"
                  />
                ) : summary.rank === 3 ? (
                  <img
                    src={Rank3}
                    alt="Hạng 3"
                    className="w-6 h-6 object-contain mx-auto"
                  />
                ) : (
                  <span className="text-xs font-semibold">
                    {summary.rank ?? "—"}
                  </span>
                )}
              </td>

              <td>
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar
                    src={summary.userAvatarUrl}
                    name={summary.userDisplayName || "?"}
                    size="sm"
                  />
                  <span className="font-medium text-[var(--ink-1)] truncate">
                    {summary.userDisplayName || "Không rõ"}
                  </span>
                </div>
              </td>

              <td className="font-semibold font-mono text-[var(--ink-1)] text-right tabular-nums">
                {summary.totalPoint} đ
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
