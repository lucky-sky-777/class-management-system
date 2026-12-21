import { Link } from "react-router-dom";
import { Shuffle } from "lucide-react";
import type { ClassDiagramData } from "@features/class-diagram/types";

interface UnseatedMembersPanelProps {
  classId: string;
  data: ClassDiagramData;
  unseatedMembers: { id: string; name: string }[];
  selectedStudentId: string | null;
  onSelectStudent: (id: string) => void;
  onShuffle: () => void;
}

export const UnseatedMembersPanel = ({
  classId,
  data,
  unseatedMembers,
  selectedStudentId,
  onSelectStudent,
  onShuffle,
}: UnseatedMembersPanelProps) => {
  return (
    <div className="bg-[var(--accent-subtle)] p-3.5 rounded-[var(--r-card)] border border-[var(--primary-border)] animate-fade-in flex flex-col gap-3">
      <div className="flex justify-between items-start sm:items-center gap-2">
        <div className="flex-1 leading-snug">
          <span className="text-[12px] font-semibold text-[var(--accent-text)]">
            Danh sách xếp chỗ
          </span>
          <span className="text-[12px] text-[var(--ink-2)] ml-1.5 inline-block">
            (Cần phân tổ trước khi xếp chỗ.{" "}
            <Link
              to={`/class/${classId}/emulation`}
              className="font-medium text-[var(--accent-text)] underline hover:opacity-80 transition-opacity"
            >
              Đi đến thi đua
            </Link>
            )
          </span>
        </div>

        <button
          type="button"
          onClick={onShuffle}
          className="btn-ui btn-ui-secondary btn-ui-sm shrink-0"
        >
          <Shuffle size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>Xếp tự động</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto pr-2 custom-scrollbar">
        {unseatedMembers.map((m) => {
          let isAssigned = false;
          data.groups.forEach((g) =>
            g.desks.forEach((d) =>
              d.positions.forEach((p) => {
                if (p.student?.id === m.id) isAssigned = true;
              }),
            ),
          );

          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectStudent(m.id)}
              className={`px-2.5 py-1.5 rounded-[7px] text-[12px] font-medium border transition-colors ${
                selectedStudentId === m.id
                  ? "bg-[var(--accent-fill)] text-white border-transparent"
                  : isAssigned
                    ? "bg-[var(--bg-surface-3)] text-[var(--ink-3)] border-[var(--rule)]"
                    : "bg-[var(--bg-surface)] text-[var(--ink-1)] border-[var(--rule-md)] hover:bg-[var(--bg-surface-2)]"
              }`}
            >
              {m.name} {isAssigned && "✓"}
            </button>
          );
        })}
      </div>
    </div>
  );
};
