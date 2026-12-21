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
    <div className="bg-[var(--warm-fill)] p-3 rounded-xl border border-[var(--warm-border)] animate-in fade-in zoom-in-95 duration-300 flex flex-col gap-3">
      <div className="flex justify-between items-start sm:items-center gap-2 mb-3">
        <div className="flex-1 leading-snug">
          <span className="text-[10px] md:text-xs font-bold text-[var(--warm-600)] uppercase tracking-wider">
            Danh sách xếp chỗ
          </span>
          <span className="text-[9px] md:text-[10px] text-[var(--ink-3)] font-medium ml-1.5 normal-case tracking-normal inline-block">
            (Cần phân tổ trước khi xếp chỗ.{" "}
            <Link
              to={`/class/${classId}/emulation`}
              className="font-bold text-[var(--warm-600)] underline hover:text-[var(--warm-800)] transition-colors"
            >
              Tại đây!
            </Link>
            )
          </span>
        </div>

        <button
          onClick={onShuffle}
          className="group flex items-center shrink-0 gap-1.5 px-3 py-1.5 bg-white border border-[var(--warm-border)] text-[var(--warm-600)] rounded-lg text-[10px] md:text-xs font-bold shadow-[var(--shadow-sm)] hover:bg-[var(--bg-surface-2)] transition-[transform,background-color,border-color,color,opacity,box-shadow] active:scale-95"
        >
          <Shuffle
            size={14}
            strokeWidth={2.5}
            className="transition-transform duration-300 group-hover:rotate-45"
          />
          <span className="tracking-wide">Xếp tự động</span>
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
              onClick={() => onSelectStudent(m.id)}
              className={`px-3 py-1.5 rounded-md text-[10px] md:text-xs font-bold border transition-[transform,background-color,border-color,color,opacity,box-shadow] ${
                selectedStudentId === m.id
                  ? "bg-[var(--warm-600)] text-white border-[var(--warm-600)] shadow-[var(--shadow-sm)]"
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
