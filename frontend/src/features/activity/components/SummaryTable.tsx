import React from "react";
import { EmptyState, Icons, Skeleton } from "@/components/lg";
import { Avatar } from "@shared/components/ui/Avatar";
import type { ActivitySummary } from "@features/activity/types";
import Rank1 from "@assets/rank1.png";
import Rank2 from "@assets/rank2.png";
import Rank3 from "@assets/rank3.png";

interface SummaryTableProps {
  summaries: ActivitySummary[];
  isLoading: boolean;
}

export const SummaryTable: React.FC<SummaryTableProps> = ({ summaries, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-3 p-card-ui">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-10 w-full rounded-ui-control" />
        ))}
      </div>
    );
  }

  if (summaries.length === 0) {
    return (
      <EmptyState
        icon={<Icons.Trophy size={22} />}
        title="Chưa có dữ liệu thống kê"
        body="Điểm rèn luyện tích lũy sẽ hiển thị sau khi có hoạt động được duyệt."
      />
    );
  }

  return (
    <div className="lg-table__scroll">
      <table className="lg-table">
        <caption className="sr-only">Bảng xếp hạng điểm rèn luyện</caption>
        <thead>
          <tr>
            <th scope="col" className="w-20">Hạng</th>
            <th scope="col">Thành viên</th>
            <th scope="col" data-align="end">Điểm tích lũy</th>
          </tr>
        </thead>
        <tbody>
          {summaries.map((summary) => (
            <tr key={summary.userId}>
              <td className="tabular-nums">
                {summary.rank === 1 ? (
                  <img src={Rank1} alt="Hạng 1" className="size-6 object-contain" />
                ) : summary.rank === 2 ? (
                  <img src={Rank2} alt="Hạng 2" className="size-6 object-contain" />
                ) : summary.rank === 3 ? (
                  <img src={Rank3} alt="Hạng 3" className="size-6 object-contain" />
                ) : (
                  <span className="text-ui-subhead text-ink-2">
                    {summary.rank ?? "—"}
                  </span>
                )}
              </td>

              <td>
                <div className="flex items-center gap-2.5">
                  <Avatar
                    src={summary.userAvatarUrl ?? undefined}
                    name={summary.userDisplayName || "?"}
                    size="sm"
                  />
                  <span className="text-ui-headline text-ink">
                    {summary.userDisplayName || "Không rõ"}
                  </span>
                </div>
              </td>

              <td data-align="end" className="font-medium tabular-nums text-ink">
                {summary.totalPoint}đ
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
