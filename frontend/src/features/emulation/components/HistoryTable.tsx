import { useMemo } from "react";
import * as Icons from "@/components/lg/icons";
import { Avatar, Button, Card, CardHeader } from "@shared/components/ui";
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
    <Card>
      <CardHeader className="items-center">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-ink">
            Lịch sử thi đua — {label}
          </h2>
          <p className="mt-0.5 text-xs tabular-nums text-ink-3">
            {filteredHistory.length} ghi nhận trong tuần đã chọn
          </p>
        </div>

        <Button
          variant="outline"
          size="xs"
          disabled={!selectedTeam}
          onClick={onOpenPointModal}
          leftIcon={<Icons.Plus size={14} />}
        >
          Ghi điểm
        </Button>
      </CardHeader>

      <div className="cm-table-scroll custom-scrollbar md:max-h-96 md:overflow-y-auto">
        {filteredHistory.length === 0 ? (
          <div className="py-12 text-center text-xs text-ink-3">
            Chưa có lịch sử ghi điểm nào cho {label}.
          </div>
        ) : (
          <table className="cm-table">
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
                  <td className="whitespace-nowrap font-mono text-xs tabular-nums text-ink-3">
                    {log.date}
                  </td>
                  <td className="whitespace-normal text-sm text-ink">
                    {log.content}
                  </td>
                  <td
                    data-align="end"
                    className={`whitespace-nowrap text-sm font-semibold tabular-nums ${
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
