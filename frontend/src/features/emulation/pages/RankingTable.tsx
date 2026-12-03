import type { TeamRanking } from "@features/emulation/types";
import Rank1 from "@assets/rank1.png";
import Rank2 from "@assets/rank2.png";
import Rank3 from "@assets/rank3.png";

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
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center gap-2 px-1">
        <span className="w-1 h-4 bg-[var(--primary)] rounded-full" aria-hidden="true" />
        <h2 className="text-sm font-sans font-bold uppercase tracking-wider text-[var(--ink-1)]">
          {title}
        </h2>
      </div>

      {/* Podium */}
      <div className="card flex items-end justify-center gap-3 md:gap-5 pt-10 pb-6 px-4">
        {podiumOrder.map((team) => {
          if (!team) return null;
          const isTop1 = team.rank === 1;
          const podiumHeight = isTop1
            ? "h-32 md:h-40"
            : team.rank === 2
              ? "h-24 md:h-28"
              : "h-20 md:h-24";

          return (
            <div
              key={team.teamId}
              className="flex flex-col items-center flex-1 max-w-[130px]"
            >
              <div className="mb-2.5">
                <img
                  src={getMedal(team.rank)!}
                  alt={`Hạng ${team.rank}`}
                  className={`${
                    isTop1
                      ? "w-14 h-14 md:w-16 md:h-16"
                      : "w-11 h-11 md:w-12 md:h-12"
                  } object-contain`}
                />
              </div>

              <div
                className={`w-full rounded-t-[var(--r-xl)] flex flex-col items-center justify-end pb-3 ${podiumHeight} ${
                  isTop1
                    ? "bg-[var(--primary)] text-white"
                    : "bg-[var(--bg-surface-2)] border-t border-x border-[var(--rule)] text-[var(--ink-1)]"
                }`}
              >
                <span
                  className={`text-[10px] font-semibold uppercase tracking-wider mb-0.5 ${
                    isTop1 ? "text-white/80" : "text-[var(--ink-3)]"
                  }`}
                >
                  Điểm
                </span>
                <span className="text-lg md:text-xl font-mono font-bold tabular-nums">
                  {team.points}
                </span>
              </div>

              <div className="mt-2.5 text-center">
                <span className="text-xs font-semibold text-[var(--ink-1)]">
                  Tổ {team.teamId}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {others.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {others.map((team) => (
            <div
              key={team.teamId}
              className="card flex items-center justify-between p-3.5"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-[var(--r-md)] bg-[var(--bg-surface-2)] flex items-center justify-center font-mono font-semibold text-xs text-[var(--ink-2)] border border-[var(--rule)] tabular-nums">
                  #{team.rank}
                </div>
                <span className="text-xs font-semibold text-[var(--ink-1)]">
                  Tổ {team.teamId}
                </span>
              </div>
              <div className="text-right tabular-nums">
                <span className="text-sm font-mono font-bold text-[var(--primary-text)]">
                  {team.points}
                </span>
                <span className="text-[10px] block text-[var(--ink-3)]">
                  Điểm
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
