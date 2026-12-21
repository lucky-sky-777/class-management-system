import type { TeamRanking } from "@features/emulation/types";
import Rank1 from "@assets/rank1.png";
import Rank2 from "@assets/rank2.png";
import Rank3 from "@assets/rank3.png";

interface RankingTableProps {
  title: string;
  rows: TeamRanking[];
}

export const RankingTable = ({ title, rows }: RankingTableProps) => {
  // Sắp xếp thứ tự hiển thị bục từ trái qua phải chuẩn quốc tế: Hạng 2 - Hạng 1 - Hạng 3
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
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-2 px-0.5">
        <h3 className="text-[15px] font-semibold text-[var(--ink-1)]">
          {title}
        </h3>
      </div>

      <div className="flex items-end justify-center gap-3 md:gap-5 pt-10 pb-8 px-4 surface-card relative overflow-hidden">

        {podiumOrder.map((team) => {
          if (!team) return null;
          const isTop1 = team.rank === 1;

          // Chiều cao bục giật cấp nhịp nhàng
          const podiumHeight = isTop1
            ? "h-36 md:h-44"
            : team.rank === 2
              ? "h-26 md:h-32"
              : "h-20 md:h-24";

          return (
            <div
              key={team.teamId}
              className="flex flex-col items-center flex-1 max-w-[140px] group"
            >
              {/* Huy hiệu/Huy chương nổi bật, hover vào sẽ phóng to nhẹ */}
              <div className="relative mb-3 transition-transform group-hover:scale-110 duration-300">
                <img
                  src={getMedal(team.rank)!}
                  alt={`Hạng ${team.rank}`}
                  className={`${isTop1 ? "w-16 h-16 md:w-20 md:h-20" : "w-12 h-12 md:w-14 md:h-14"} object-contain drop-shadow-lg`}
                />
              </div>

              <div
                className={`w-full rounded-t-[12px] flex flex-col items-center justify-end pb-3.5 transition-colors ${podiumHeight} ${
                  isTop1
                    ? "bg-[var(--accent-fill)]"
                    : "bg-[var(--bg-surface-2)] border-t border-x border-[var(--rule)]"
                }`}
              >
                <span
                  className={`text-[11px] font-medium mb-0.5 ${
                    isTop1 ? "text-white/80" : "text-[var(--ink-3)]"
                  }`}
                >
                  Điểm
                </span>
                <span
                  className={`text-[20px] md:text-[22px] font-mono font-semibold tabular-nums ${
                    isTop1 ? "text-white" : "text-[var(--ink-1)]"
                  }`}
                >
                  {team.points}
                </span>
              </div>

              <div className="mt-2.5 text-center">
                <span className="text-[12px] font-semibold text-[var(--ink-1)]">
                  Tổ {team.teamId}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. CÁC TỔ XẾP HẠNG CÒN LẠI (DẠNG GRID BENTO) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {others.map((team) => (
          <div
            key={team.teamId}
            className="flex items-center justify-between p-3.5 bg-surface rounded-xl border border-[var(--rule)] hover:border-[var(--rule-lg)] hover:shadow-xs transition-all group"
          >
            <div className="flex items-center gap-3">
              {/* Vòng tròn số thứ tự hạng, hover chuột vào sẽ đảo ngược màu cực bắt mắt */}
              <div className="w-8 h-8 rounded-lg bg-[var(--bg-surface-2)] flex items-center justify-center font-mono font-black text-xs text-[var(--ink-2)] border border-[var(--rule)] group-hover:bg-[var(--ink-1)] group-hover:text-surface transition-colors">
                #{team.rank}
              </div>
              <span className="text-xs font-bold text-[var(--ink-1)] uppercase tracking-tight">
                Tổ {team.teamId}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[14px] font-mono font-semibold tabular-nums text-[var(--ink-1)]">
                {team.points}
              </span>
              <span className="text-[11px] block text-[var(--ink-3)]">
                điểm
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
