import { Trophy } from "lucide-react";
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

  // Olympic podium order: 2nd - 1st - 3rd (preserving any tied teams in `others`)
  const top1 = rows.find((r) => r.rank === 1);
  const top2 = rows.find((r) => r.rank === 2);
  const top3 = rows.find((r) => r.rank === 3);
  const podiumOrder = [top2, top1, top3].filter(
    (item): item is TeamRanking => Boolean(item),
  );
  const podiumIds = new Set(podiumOrder.map((t) => t.teamId));
  const others = rows.filter((r) => !podiumIds.has(r.teamId));

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <span
          className="w-1 h-4 bg-[var(--primary)] rounded-full"
          aria-hidden="true"
        />
        <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--ink-1)]">
          {title}
        </h2>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={<Trophy size={20} />}
          title="Chưa có dữ liệu xếp hạng"
          description="Điểm thi đua sẽ được cập nhật khi các tổ có ghi nhận."
          className="py-10"
        />
      ) : (
        <>
          <div className="flex items-end justify-center gap-3 sm:gap-5 pt-10 pb-8 px-4 bg-[var(--bg-surface)] rounded-[var(--r-xl)] border border-[var(--rule)]">
            {podiumOrder.map((team) => {
              const isTop1 = team.rank === 1;
              const medal = getMedal(team.rank);
              const heightClass = isTop1
                ? "h-36 sm:h-40"
                : team.rank === 2
                  ? "h-24 sm:h-32"
                  : "h-20 sm:h-24";

              return (
                <div
                  key={team.teamId}
                  className="flex flex-col items-center flex-1 max-w-[136px] min-w-0"
                >
                  {medal && (
                    <img
                      src={medal}
                      alt={`Hạng ${team.rank}`}
                      width={isTop1 ? 64 : 48}
                      height={isTop1 ? 64 : 48}
                      className={`mb-2.5 object-contain ${
                        isTop1 ? "w-14 h-14 sm:w-16 sm:h-16" : "w-11 h-11 sm:w-12 sm:h-12"
                      }`}
                    />
                  )}

                  <div
                    className={`w-full rounded-t-[var(--r-lg)] flex flex-col items-center justify-end pb-3.5 ${heightClass} ${
                      isTop1
                        ? "bg-[var(--primary-solid)] text-white"
                        : "bg-[var(--bg-surface-2)] border-t border-x border-[var(--rule-md)] text-[var(--ink-1)]"
                    }`}
                  >
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-wide ${
                        isTop1 ? "text-white/80" : "text-[var(--ink-3)]"
                      }`}
                    >
                      điểm
                    </span>
                    <span className="text-xl sm:text-2xl font-bold tabular-nums leading-tight">
                      {team.points}
                    </span>
                  </div>

                  <span className="mt-2.5 text-xs font-semibold text-[var(--ink-1)] truncate max-w-full text-center">
                    {getTeamLabel(team.teamId)}
                  </span>
                </div>
              );
            })}
          </div>

          {others.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {others.map((team) => (
                <div
                  key={team.teamId}
                  className="flex items-center justify-between gap-3 p-3.5 bg-[var(--bg-surface)] rounded-[var(--r-lg)] border border-[var(--rule)] hover:border-[var(--rule-md)] transition-[border-color] duration-140"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-[var(--r-md)] bg-[var(--bg-surface-2)] border border-[var(--rule)] flex items-center justify-center font-mono font-bold text-xs text-[var(--ink-2)] tabular-nums shrink-0">
                      #{team.rank}
                    </span>
                    <span className="text-sm font-semibold text-[var(--ink-1)] truncate">
                      {getTeamLabel(team.teamId)}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-sm font-bold tabular-nums text-[var(--primary)]">
                      {team.points}
                    </span>
                    <span className="block text-[11px] text-[var(--ink-3)]">
                      điểm
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
};
