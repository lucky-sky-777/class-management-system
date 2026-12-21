import { Tabs, type TabItem } from "@shared/components/ui";
import type { ClassDiagramData } from "@features/class-diagram/types";

interface ClassDiagramToolbarProps {
  mode: "view" | "attendance" | "setup";
  onModeChange: (mode: "view" | "attendance" | "setup") => void;
  data: ClassDiagramData;
}

const MODE_TABS: TabItem<"view" | "attendance" | "setup">[] = [
  { id: "view", label: "Xem sơ đồ" },
  { id: "attendance", label: "Điểm danh" },
  { id: "setup", label: "Xếp chỗ" },
];

export const ClassDiagramToolbar = ({
  mode,
  onModeChange,
  data,
}: ClassDiagramToolbarProps) => {
  const lateCount = (data as ClassDiagramData & { lateCount?: number }).lateCount;

  const stats = [
    { dot: "bg-ink-3", label: "Sĩ số", val: data.totalStudents, text: "text-ink" },
    { dot: "bg-success", label: "Có mặt", val: data.presentCount, text: "text-success-text" },
    { dot: "bg-warning", label: "Vắng phép", val: data.excusedCount, text: "text-warning-text" },
    { dot: "bg-danger", label: "Không phép", val: data.unexcusedCount, text: "text-danger-text" },
    ...(typeof lateCount === "number" && lateCount > 0
      ? [{ dot: "bg-info", label: "Đi trễ", val: lateCount, text: "text-accent-strong" }]
      : []),
  ];

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="flex flex-col items-start justify-between gap-3 rounded-ui-card border border-hairline bg-surface px-4 py-2.5 lg:flex-row lg:items-center"
    >
      <Tabs
        variant="pill"
        items={MODE_TABS}
        value={mode}
        onChange={onModeChange}
        ariaLabel="Chế độ tương tác sơ đồ lớp"
      />

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-ui-callout">
        {stats.map((s) => (
          <div key={s.label} className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`size-2 shrink-0 rounded-pill ${s.dot}`}
            />
            <span className="text-ink-2">{s.label}:</span>
            <span className={`font-semibold tabular-nums ${s.text}`}>
              {s.val}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
