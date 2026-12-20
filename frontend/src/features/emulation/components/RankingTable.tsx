import { Icons, UICard, UICardHeader } from "@/components/lg";
import { EmptyState } from "@shared/components/ui";
import type { TeamRanking } from "@features/emulation/types";
import Rank1 from "@assets/rank1.png";
import Rank2 from "@assets/rank2.png";
import Rank3 from "@assets/rank3.png";

interface RankingTableProps {
  title: string;
  rows: TeamRanking[];
  groupNameMap?: Map<number, string>;
}

const getMedal = (rank: number) => {
  if (rank === 1) return Rank1;
  if (rank === 2) return Rank2;
  if (rank === 3) return Rank3;
  return null;
};

export const RankingTable = ({
  title,
  rows,
  groupNameMap,
}: RankingTableProps) => {
  const getTeamLabel = (teamId: number) =>
    groupNameMap?.get(teamId) || `Tổ ${teamId}`;

  return (
    <UICard padded={false} className="overflow-hidden">
      <div className="border-b border-hairline px-card-ui pt-4">
        <UICardHeader title={title} className="mb-3" />
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={<Icons.Trophy size={20} />}
          title="Chưa có dữ liệu xếp hạng"
          description="Điểm thi đua sẽ được cập nhật khi các tổ có ghi nhận."
          className="py-10"
        />
      ) : (
        <div className="lg-table__scroll">
          <table className="lg-table">
            <thead>
              <tr>
                <th scope="col" className="w-20">
                  Hạng
                </th>
                <th scope="col">Tổ</th>
                <th scope="col" data-align="end" className="w-28">
                  Điểm
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((team) => {
                const medal = getMedal(team.rank);
                return (
                  <tr key={team.teamId}>
                    <td className="tabular-nums">
                      {medal ? (
                        <img
                          src={medal}
                          alt={`Hạng ${team.rank}`}
                          width={24}
                          height={24}
                          className="size-6 object-contain"
                        />
                      ) : (
                        <span className="text-ui-subhead text-ink-2">
                          {team.rank}
                        </span>
                      )}
                    </td>
                    <td className="text-ui-headline text-ink">
                      {getTeamLabel(team.teamId)}
                    </td>
                    <td
                      data-align="end"
                      className="tabular-nums text-ui-headline text-ink"
                    >
                      {team.points} điểm
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </UICard>
  );
};
