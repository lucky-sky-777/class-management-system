import { useMemo } from "react";
import { Icons, UICard, UICardHeader } from "@/components/lg";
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
    <UICard padded={false} className="overflow-hidden">
      <div className="border-b border-hairline px-card-ui pt-4">
        <UICardHeader
          title={`Lịch sử thi đua — ${label}`}
          caption={`${filteredHistory.length} ghi nhận`}
          className="mb-3"
          action={
            <Button
              variant="primary"
              size="sm"
              disabled={!selectedTeam}
              onClick={onOpenPointModal}
              leftIcon={<Icons.Plus size={15} />}
            >
              Ghi điểm
            </Button>
          }
        />
      </div>

      <div className="lg-table__scroll custom-scrollbar md:max-h-96 md:overflow-y-auto">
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
                  Người phê duyệt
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
                    {log.points >= 0 ? `+${log.points}` : log.points} điểm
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
    </UICard>
  );
};
