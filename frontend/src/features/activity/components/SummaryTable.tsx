import React from "react";
import * as Icons from "@/components/lg/icons";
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
      <div role="status" aria-label="Đang tải thống kê…" className="space-y-3 p-card-ui">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  if (summaries.length === 0) {
    return (
      <EmptyState
        icon={<Icons.Trophy size={22} />}
        title="Chưa có dữ liệu thống kê"
        description="Điểm rèn luyện của thành viên sẽ được tổng hợp sau khi hoạt động hoàn tất."
        className="py-12"
      />
    );
  }

  return (
    <div className="cm-table-scroll">
      <table className="cm-table">
        <thead>
          <tr>
            <th scope="col" className="w-20">
              Hạng
            </th>
            <th scope="col">Thành viên</th>
            <th scope="col" data-align="end" className="w-36">
              Điểm tích lũy
            </th>
          </tr>
        </thead>
        <tbody>
          {summaries.map((summary) => (
            <tr key={summary.userId}>
              <td className="tabular-nums">
                {summary.rank === 1 ? (
                  <img
                    src={Rank1}
                    alt="Hạng 1"
                    width={24}
                    height={24}
                    className="size-6 object-contain"
                  />
                ) : summary.rank === 2 ? (
                  <img
                    src={Rank2}
                    alt="Hạng 2"
                    width={24}
                    height={24}
                    className="size-6 object-contain"
                  />
                ) : summary.rank === 3 ? (
                  <img
                    src={Rank3}
                    alt="Hạng 3"
                    width={24}
                    height={24}
                    className="size-6 object-contain"
                  />
                ) : (
                  <span className="text-ui-subhead text-ink-2">
                    {summary.rank ?? "—"}
                  </span>
                )}
              </td>

              <td>
                <div className="flex min-w-0 items-center gap-2.5">
                  <Avatar
                    src={summary.userAvatarUrl ?? undefined}
                    name={summary.userDisplayName || "Thành viên"}
                    size="sm"
                  />
                  <span className="truncate text-ui-body text-ink">
                    {summary.userDisplayName || "Không rõ"}
                  </span>
                </div>
              </td>

              <td data-align="end" className="tabular-nums text-ui-headline text-ink">
                {new Intl.NumberFormat("vi-VN").format(summary.totalPoint)} đ
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
