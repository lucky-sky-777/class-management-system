import { useMemo } from "react";
import { Icons } from "@shared/components/icons";
import { Avatar, Button, Card, CardHeader } from "@shared/components/ui";
import type { CompetitionHistory } from "@features/emulation/types";

interface EmulationHistoryProps {
  selectedTeam: number;
  selectedTeamName?: string;
  history: CompetitionHistory[];
  onOpenPointModal?: () => void;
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
    <Card className="overflow-hidden">
      <CardHeader className="items-center py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-ink">
            Lịch sử thi đua — {label}
          </h2>
          <p className="mt-0.5 text-xs tabular-nums text-ink-2">
            {filteredHistory.length} ghi nhận
          </p>
        </div>
        {onOpenPointModal && (
          <Button
            variant="primary"
            size="sm"
            disabled={!selectedTeam}
            onClick={onOpenPointModal}
            leftIcon={<Icons.Plus size={15} />}
          >
            Ghi điểm
          </Button>
        )}
      </CardHeader>

      <div className="lg-table__scroll custom-scrollbar md:max-h-96 md:overflow-y-auto">
        {filteredHistory.length === 0 ? (
          <div className="py-16 text-center text-sm text-ink-2">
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
                  Người phê duyệt
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((log) => (
                <tr key={log.id}>
                  <td className="font-mono text-xs tabular-nums text-ink-2 whitespace-nowrap">
                    {log.date}
                  </td>
                  <td className="text-ink">{log.content}</td>
                  <td
                    data-align="end"
                    className={`font-semibold tabular-nums whitespace-nowrap ${
                      log.points >= 0 ? "text-success-text" : "text-danger-text"
                    }`}
                  >
                    {log.points >= 0 ? `+${log.points}` : log.points} điểm
                  </td>
                  <td className="hidden md:table-cell">
                    <div className="flex min-w-0 items-center gap-2">
                      <Avatar
                        src={log.actor_avatar_url ?? undefined}
                        name={log.actor || "?"}
                        size="xs"
                      />
                      <span className="truncate text-xs text-ink-2">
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
    </Card>
  );
};
