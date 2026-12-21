import { useMemo } from "react";
import { Icons } from "@/components/lg";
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
    <div className="overflow-hidden rounded-ui-card border border-hairline bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-3">
        <div className="min-w-0">
          <h3 className="text-ui-headline text-ink">
            Lịch sử ghi điểm — {label}
          </h3>
          <p className="text-ui-caption tabular-nums text-ink-2">
            {filteredHistory.length} ghi nhận trong tuần này
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          disabled={!selectedTeam}
          onClick={onOpenPointModal}
          leftIcon={<Icons.Plus size={14} />}
        >
          Ghi điểm
        </Button>
      </div>

      <div className="lg-table__scroll custom-scrollbar md:max-h-[28rem] md:overflow-y-auto">
        {filteredHistory.length === 0 ? (
          <div className="py-16 text-center text-ui-callout text-ink-2">
            Chưa có lịch sử ghi điểm nào cho {label}.
          </div>
        ) : (
          <table className="lg-table">
            <thead>
              <tr>
                <th scope="col" className="w-36">
                  Thời gian
                </th>
                <th scope="col">Nội dung</th>
                <th scope="col" data-align="end" className="w-28">
                  Biến động
                </th>
                <th scope="col" className="hidden w-44 md:table-cell">
                  Người ghi
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((log) => (
                <tr key={log.id}>
                  <td className="font-mono text-ui-caption tabular-nums text-ink-2">
                    {log.date}
                  </td>
                  <td className="whitespace-normal text-ui-body text-ink">
                    {log.content}
                  </td>
                  <td
                    data-align="end"
                    className={`tabular-nums text-ui-headline ${
                      log.points >= 0 ? "text-success-text" : "text-danger-text"
                    }`}
                  >
                    {log.points >= 0 ? `+${log.points}` : log.points} đ
                  </td>
                  <td className="hidden md:table-cell">
                    <div className="flex min-w-0 items-center gap-2">
                      <Avatar
                        src={log.actor_avatar_url ?? undefined}
                        name={log.actor || "?"}
                        size="xs"
                      />
                      <span className="truncate text-ui-callout text-ink-2">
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
