import type { CompetitionHistory } from "@features/emulation/types";

interface EmulationHistoryProps {
  selectedTeam: number;
  history: CompetitionHistory[];
  onOpenPointModal: () => void;
}

export const HistoryTable = ({
  selectedTeam,
  history,
  // canEdit,
  onOpenPointModal,
}: EmulationHistoryProps) => {
  const filteredHistory = history.filter((h) => h.teamId === selectedTeam);

  return (
    <div className="surface-card overflow-hidden flex flex-col h-[450px]">
      <div className="px-4 py-3 border-b border-[var(--rule)] flex justify-between items-center sticky top-0 z-raised bg-[var(--bg-surface)]">
        <h3 className="text-[15px] font-semibold text-[var(--ink-1)]">
          Lịch sử thi đua tổ {selectedTeam}
        </h3>

        <button
          type="button"
          onClick={onOpenPointModal}
          className="btn-ui btn-ui-primary btn-ui-sm"
        >
          Ghi điểm
        </button>
      </div>

      <div className="flex-1 overflow-y-auto md:block bg-[var(--bg-surface)]">
        <table className="w-full text-left border-collapse">
          <thead className="hidden md:table-header-group sticky top-0 bg-[var(--bg-surface-2)] text-[var(--ink-3)] font-medium text-[12px] border-b border-[var(--rule)] z-raised">
            <tr>
              <th className="px-5 py-3 w-44">Thời gian</th>
              <th className="px-5 py-3">Nội dung thay đổi</th>
              <th className="px-5 py-3 text-left w-28">Biến động</th>
              <th className="px-5 py-3 text-left w-40">Người phê duyệt</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--rule)]">
            {filteredHistory.length > 0 ? (
              [...filteredHistory].map((log) => (
                <tr
                  key={log.id}
                  className="hover:bg-[var(--bg-surface-2)] transition-colors group flex flex-col md:table-row p-3 md:p-0"
                >
                  <td className="md:table-cell md:px-5 md:py-3">
                    <span className="font-mono text-[12px] text-[var(--ink-2)] tabular-nums">
                      {log.date}
                    </span>
                  </td>

                  <td className="md:table-cell md:px-5 md:py-3">
                    <p className="text-[13px] text-[var(--ink-1)] font-medium leading-snug max-w-md">
                      {log.content}
                    </p>
                  </td>

                  <td className="md:table-cell md:px-5 md:py-3 text-left">
                    <span
                      className={`text-[13px] font-semibold font-mono tabular-nums ${
                        log.points >= 0
                          ? "text-[var(--green-text)]"
                          : "text-[var(--red-text)]"
                      }`}
                    >
                      {log.points >= 0 ? `+${log.points}` : log.points}
                    </span>
                  </td>

                  {/* 4. Người phê duyệt */}
                  <td className="md:table-cell md:px-6 md:py-3.5">
                    <div className="flex items-center gap-2.5 justify-start">
                      {/* Kiểm tra nếu có log.actor_avatar_url thì hiện ảnh, không thì hiện chữ cái đầu */}
                      {log.actor_avatar_url ? (
                        <img
                          src={log.actor_avatar_url}
                          alt={log.actor}
                          className="w-7 h-7 rounded-full object-cover border border-[var(--rule)] shadow-sm"
                        />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-[var(--blue-fill)] border border-[var(--blue-border)] flex-shrink-0 flex items-center justify-center text-[10px] font-black text-[var(--blue-text)] shadow-sm">
                          {log.actor.charAt(0).toUpperCase()}
                        </div>
                      )}

                      <span className="text-[12px] font-bold text-[var(--ink-2)] whitespace-nowrap">
                        {log.actor}
                      </span>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="py-16 text-center">
                  <span className="text-[var(--ink-3)] text-[13px]">
                    Chưa có bản ghi thi đua nào.
                  </span>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
