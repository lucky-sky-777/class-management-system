import type { CompetitionHistory } from "@features/emulation/types";
import { Avatar } from "@shared/components/ui/Avatar";
import { Button } from "@shared/components/Button";
import { Plus } from "lucide-react";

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
    <div className="card flex flex-col h-[440px]">
      <div className="px-4 py-3.5 border-b border-[var(--rule)] bg-[var(--bg-surface)] flex justify-between items-center gap-3 shrink-0">
        <h2 className="text-base font-serif font-semibold text-[var(--ink-1)] truncate">
          Lịch sử thi đua tổ {selectedTeam}
        </h2>

        <Button
          variant="primary"
          size="sm"
          onClick={onOpenPointModal}
          leftIcon={<Plus size={14} />}
        >
          Ghi điểm
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain bg-[var(--bg-surface)]">
        <table className="data-table">
          <thead className="hidden md:table-header-group sticky top-0 z-10">
            <tr>
              <th className="w-36">Thời gian</th>
              <th>Nội dung thay đổi</th>
              <th className="w-24 text-right">Biến động</th>
              <th className="w-44">Người phê duyệt</th>
            </tr>
          </thead>

          <tbody>
            {filteredHistory.length > 0 ? (
              filteredHistory.map((log) => (
                <tr
                  key={log.id}
                  className="flex flex-col md:table-row gap-1.5 p-3.5 md:p-0"
                >
                  <td>
                    <span className="font-mono text-xs text-[var(--ink-2)] bg-[var(--bg-surface-2)] px-2 py-0.5 rounded-[var(--r-sm)] tabular-nums">
                      {log.date}
                    </span>
                  </td>

                  <td>
                    <p className="text-sm text-[var(--ink-1)] font-medium leading-snug max-w-md break-words">
                      {log.content}
                    </p>
                  </td>

                  <td className="md:text-right">
                    <span
                      className={`text-sm font-mono font-bold tabular-nums ${
                        log.points >= 0
                          ? "text-[var(--green-text)]"
                          : "text-[var(--red-text)]"
                      }`}
                    >
                      {log.points >= 0 ? `+${log.points}` : log.points}
                    </span>
                  </td>

                  <td>
                    <div className="flex items-center gap-2 min-w-0">
                      <Avatar
                        src={log.actor_avatar_url}
                        name={log.actor}
                        size="xs"
                      />
                      <span className="text-xs font-medium text-[var(--ink-2)] truncate">
                        {log.actor}
                      </span>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="py-16 text-center text-sm text-[var(--ink-3)]">
                  Chưa có bản ghi thi đua nào cho tổ này.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
