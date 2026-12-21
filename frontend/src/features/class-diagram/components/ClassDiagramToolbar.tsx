import type { ClassDiagramData } from "@features/class-diagram/types";

interface ClassDiagramToolbarProps {
  mode: "view" | "attendance" | "setup";
  onModeChange: (mode: "view" | "attendance" | "setup") => void;
  data: ClassDiagramData;
}

export const ClassDiagramToolbar = ({
  mode,
  onModeChange,
  data,
}: ClassDiagramToolbarProps) => {
  return (
    <div
      className="surface-card p-3 relative z-raised"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 w-full">
        <div className="flex bg-[var(--bg-surface-2)] p-1 rounded-[var(--r-control)] w-full sm:w-auto border border-[var(--rule)]">
          {(["view", "attendance", "setup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onModeChange(m)}
              aria-pressed={mode === m}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-[7px] text-[12px] font-medium transition-colors flex items-center justify-center ${
                mode === m
                  ? "bg-[var(--bg-surface)] text-[var(--ink-1)] shadow-[var(--shadow-xs)]"
                  : "text-[var(--ink-2)] hover:text-[var(--ink-1)]"
              }`}
            >
              {m === "view" ? "Xem" : m === "attendance" ? "Điểm danh" : "Xếp chỗ"}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 no-scrollbar justify-start sm:justify-end">
          <Badge theme="neutral" label="Sĩ số" val={data.totalStudents} />
          <Badge theme="success" label="Có mặt" val={data.presentCount} />
          <Badge theme="warning" label="Vắng phép" val={data.excusedCount} />
          <Badge theme="danger" label="Không phép" val={data.unexcusedCount} />
        </div>
      </div>
    </div>
  );
};

const Badge = ({
  theme,
  label,
  val,
}: {
  theme: "neutral" | "success" | "warning" | "danger";
  label: string;
  val: number;
}) => {
  const themeClasses = {
    neutral:
      "bg-[var(--bg-surface-3)] text-[var(--ink-2)] border-[var(--rule-md)]",
    success:
      "bg-[var(--green-fill)] text-[var(--green-text)] border-[var(--green-border)]",
    warning:
      "bg-[var(--amber-fill)] text-[var(--amber-text)] border-[var(--amber-border)]",
    danger:
      "bg-[var(--red-fill)] text-[var(--red-text)] border-[var(--red-border)]",
  };

  return (
    <div
      className={`px-2.5 py-1 rounded-[8px] text-[12px] font-medium border flex items-center gap-1.5 whitespace-nowrap tabular-nums ${themeClasses[theme]}`}
    >
      <span className="opacity-80">{label}:</span>
      <span className="font-semibold text-[var(--ink-1)]">{val}</span>
    </div>
  );
};
