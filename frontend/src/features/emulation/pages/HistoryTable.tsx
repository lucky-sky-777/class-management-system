import { Button, EmptyState, Icons, UICard, UICardHeader } from "@/components/lg";
import { Avatar } from "@shared/components/ui/Avatar";
import type { CompetitionHistory } from "@features/emulation/types";
import { cn } from "@/lib/cn";

interface EmulationHistoryProps {
  selectedTeam: number;
  history: CompetitionHistory[];
  onOpenPointModal: () => void;
}

export const HistoryTable = ({
  selectedTeam,
  history,
  onOpenPointModal,
}: EmulationHistoryProps) => {
  const filteredHistory = history.filter((h) => h.teamId === selectedTeam);

  return (
    <UICard padded={false} className="flex h-[28rem] flex-col overflow-hidden">
      <div className="shrink-0 border-b border-hairline px-card-ui py-3">
        <UICardHeader
          title={`Lịch sử thi đua tổ ${selectedTeam}`}
          action={
            <Button type="button" variant="accent" size="xs" onClick={onOpenPointModal}>
              <Icons.Plus size={14} />
              Ghi điểm
            </Button>
          }
          className="mb-0"
        />
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {filteredHistory.length === 0 ? (
          <EmptyState
            icon={<Icons.ClipboardCheck size={22} />}
            title="Chưa có bản ghi thi đua"
            body={`Ghi nhận điểm cộng hoặc điểm trừ cho tổ ${selectedTeam}.`}
          />
        ) : (
          <div className="lg-table__scroll">
            <table className="lg-table">
              <caption className="sr-only">Lịch sử thi đua tổ {selectedTeam}</caption>
              <thead>
                <tr>
                  <th scope="col">Thời gian</th>
                  <th scope="col">Nội dung</th>
                  <th scope="col" data-align="end">Điểm</th>
                  <th scope="col">Người phê duyệt</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map((log) => (
                  <tr key={log.id}>
                    <td className="tabular-nums text-ink-2">{log.date}</td>
                    <td className="whitespace-normal text-ink">{log.content}</td>
                    <td
                      data-align="end"
                      className={cn(
                        "font-medium tabular-nums",
                        log.points >= 0 ? "text-success-text" : "text-danger-text",
                      )}
                    >
                      {log.points >= 0 ? `+${log.points}` : log.points}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Avatar
                          src={log.actor_avatar_url ?? undefined}
                          name={log.actor}
                          size="xs"
                        />
                        <span className="text-ui-callout text-ink-2">{log.actor}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </UICard>
  );
};
