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
      className="flex flex-col gap-4 bg-[var(--bg-surface)] p-3 rounded-xl border border-[var(--rule-md)] shadow-[var(--shadow-sm)] relative z-10"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 w-full">
        <div className="flex bg-[var(--bg-surface-2)] p-1 rounded-lg w-full sm:w-auto border border-[var(--rule)]">
          {(["view", "attendance", "setup"] as const).map((m) => (
            <button
              key={m}
              onClick={() => onModeChange(m)}
              className={`flex-1 sm:flex-none px-3 py-2 rounded-md text-[11px] md:text-xs font-bold transition-[transform,background-color,border-color,color,opacity,box-shadow] flex items-center justify-center gap-1 ${
                mode === m
                  ? "bg-[var(--bg-surface)] text-[var(--warm-600)] shadow-[var(--shadow-xs)]"
                  : "text-[var(--ink-2)] hover:text-[var(--ink-1)]"
              }`}
            >
              <span className="hidden xs:inline">
                {m === "view"
                  ? "Xem"
                  : m === "attendance"
                    ? "Điểm danh"
                    : "Xếp chỗ"}
              </span>
              <span className="xs:hidden">
                {m === "view"
                  ? "Xem"
                  : m === "attendance"
                    ? "Điểm danh"
                    : "Xếp"}
              </span>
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
      className={`px-2 py-1.5 rounded-lg text-[10px] md:text-[11px] font-bold shadow-sm border flex items-center gap-1.5 whitespace-nowrap ${themeClasses[theme]}`}
    >
      <span className="opacity-70">{label}:</span>
      <span className="font-black text-[var(--ink-1)]">{val}</span>
    </div>
  );
};
