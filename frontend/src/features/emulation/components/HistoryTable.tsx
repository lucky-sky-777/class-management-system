import { useMemo } from "react";
import { Plus } from "lucide-react";
import { Avatar, Button } from "@shared/components/ui";
import type { CompetitionHistory } from "@features/emulation/types";

interface EmulationHistoryProps {
  selectedTeam: number;
  selectedTeamName?: string;
  history: CompetitionHistory[];
  onOpenPointModal: () => void;
}

export const HistoryTable = ({
  selectedTeam,
  selectedTeamName,
  history,
  onOpenPointModal,
}: EmulationHistoryProps) => {
  const filteredHistory = useMemo(
    () => history.filter((h) => h.teamId === selectedTeam),
    [history, selectedTeam],
  );

  const label = selectedTeamName || `Tổ ${selectedTeam}`;

  return (
    <div className="bg-[var(--bg-surface)] rounded-[var(--r-xl)] border border-[var(--rule)] overflow-hidden flex flex-col">
      <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--rule)] bg-[var(--bg-surface)] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-[var(--ink-1)] truncate">
            Lịch sử thi đua — {label}
          </h2>
          <p className="text-xs text-[var(--ink-3)] tabular-nums">
            {filteredHistory.length} ghi nhận
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          disabled={!selectedTeam}
          onClick={onOpenPointModal}
          leftIcon={<Plus size={14} aria-hidden="true" />}
        >
          Ghi điểm
        </Button>
      </div>

      <div className="overflow-x-auto md:max-h-[440px] md:overflow-y-auto custom-scrollbar">
        {filteredHistory.length === 0 ? (
          <div className="py-16 text-center text-sm text-[var(--ink-3)]">
            Chưa có lịch sử ghi điểm nào cho {label}.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="hidden md:table-header-group sticky top-0 bg-[var(--bg-surface-2)] text-[var(--ink-3)] font-semibold text-xs border-b border-[var(--rule)] z-10">
              <tr>
                <th className="px-5 py-3 w-40">Thời gian</th>
                <th className="px-5 py-3">Nội dung</th>
                <th className="px-5 py-3 text-right w-28">Biến động</th>
                <th className="px-5 py-3 w-44">Người phê duyệt</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--rule)]">
              {filteredHistory.map((log) => (
                <tr
                  key={log.id}
                  className="hover:bg-[var(--bg-surface-2)]/50 transition-[background-color] duration-140 flex flex-col gap-2 p-4 md:p-0 md:table-row"
                >
                  <td className="md:table-cell md:px-5 md:py-3.5 align-middle">
                    <span className="font-mono text-xs text-[var(--ink-2)] bg-[var(--bg-surface-2)] border border-[var(--rule)] px-2 py-0.5 rounded-[var(--r-xs)] tabular-nums">
                      {log.date}
                    </span>
                  </td>

                  <td className="md:table-cell md:px-5 md:py-3.5 align-middle">
                    <p className="text-sm text-[var(--ink-1)] font-medium leading-snug break-words">
                      {log.content}
                    </p>
                  </td>

                  <td className="md:table-cell md:px-5 md:py-3.5 md:text-right align-middle">
                    <span
                      className={`text-sm font-bold tabular-nums ${
                        log.points >= 0
                          ? "text-[var(--green-text)]"
                          : "text-[var(--red-text)]"
                      }`}
                    >
                      {log.points >= 0 ? `+${log.points}` : log.points} điểm
                    </span>
                  </td>

                  <td className="md:table-cell md:px-5 md:py-3.5 align-middle">
                    <div className="flex items-center gap-2 min-w-0">
                      <Avatar
                        src={log.actor_avatar_url ?? undefined}
                        name={log.actor || "?"}
                        size="xs"
                      />
                      <span className="text-xs font-medium text-[var(--ink-2)] truncate">
                        {log.actor}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
