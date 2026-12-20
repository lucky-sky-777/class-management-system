import { UICard, UICardHeader } from "@/components/lg";
import type { TeamRanking } from "@features/emulation/types";
import Rank1 from "@assets/rank1.png";
import Rank2 from "@assets/rank2.png";
import Rank3 from "@assets/rank3.png";
import { cn } from "@/lib/cn";

interface RankingTableProps {
  title: string;
  rows: TeamRanking[];
}

export const RankingTable = ({ title, rows }: RankingTableProps) => {
  const podiumOrder = [
    rows.find((r) => r.rank === 2),
    rows.find((r) => r.rank === 1),
    rows.find((r) => r.rank === 3),
  ].filter(Boolean);

  const others = rows.filter((r) => r.rank > 3);

  const getMedal = (rank: number) => {
    if (rank === 1) return Rank1;
    if (rank === 2) return Rank2;
    if (rank === 3) return Rank3;
    return null;
  };

  return (
    <UICard className="flex flex-col gap-5">
      <UICardHeader title={title} className="mb-0" />

      <div className="flex items-end justify-center gap-4 pt-4">
        {podiumOrder.map((team) => {
          if (!team) return null;
          const isTop1 = team.rank === 1;
          const podiumHeight = isTop1
            ? "h-36"
            : team.rank === 2
              ? "h-28"
              : "h-20";

          return (
            <div
              key={team.teamId}
              className="flex max-w-[8.5rem] flex-1 flex-col items-center"
            >
              <img
                src={getMedal(team.rank)!}
                alt={`Hạng ${team.rank}`}
                className={cn(
                  "mb-2 object-contain",
                  isTop1 ? "size-16" : "size-12",
                )}
              />

              <div
                className={cn(
                  "flex w-full flex-col items-center justify-end rounded-t-ui-card pb-3",
                  podiumHeight,
                  isTop1
                    ? "bg-accent-fill text-accent-ink"
                    : "border border-hairline bg-surface-2 text-ink",
                )}
              >
                <span className="text-ui-title-2 tabular-nums">{team.points}</span>
                <span
                  className={cn(
                    "text-ui-caption",
                    isTop1 ? "text-accent-ink/80" : "text-ink-2",
                  )}
                >
                  điểm
                </span>
              </div>

              <span className="mt-2 text-ui-subhead text-ink">Tổ {team.teamId}</span>
            </div>
          );
        })}
      </div>

      {others.length > 0 && (
        <div className="divide-y divide-hairline border-t border-hairline pt-2">
          {others.map((team) => (
            <div
              key={team.teamId}
              className="flex items-center justify-between py-2.5 text-ui-body"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-7 text-ui-subhead tabular-nums text-ink-2">
                  #{team.rank}
                </span>
                <span className="text-ink">Tổ {team.teamId}</span>
              </div>
              <span className="font-medium tabular-nums text-ink">
                {team.points} điểm
              </span>
            </div>
          ))}
        </div>
      )}
    </UICard>
  );
};
