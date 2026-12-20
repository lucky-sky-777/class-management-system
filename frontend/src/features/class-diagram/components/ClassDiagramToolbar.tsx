import { Badge, Tabs, type BadgeVariant, type TabItem } from "@shared/components/ui";
import type { ClassDiagramData } from "@features/class-diagram/types";

interface ClassDiagramToolbarProps {
  mode: "view" | "attendance" | "setup";
  onModeChange: (mode: "view" | "attendance" | "setup") => void;
  data: ClassDiagramData;
}

const MODE_TABS: TabItem<"view" | "attendance" | "setup">[] = [
  { id: "view", label: "Xem" },
  { id: "attendance", label: "Điểm danh" },
  { id: "setup", label: "Xếp chỗ" },
];

export const ClassDiagramToolbar = ({
  mode,
  onModeChange,
  data,
}: ClassDiagramToolbarProps) => {
  const lateCount = (data as ClassDiagramData & { lateCount?: number }).lateCount;

  const stats: Array<{ variant: BadgeVariant; label: string; val: number }> = [
    { variant: "neutral", label: "Sĩ số", val: data.totalStudents },
    { variant: "success", label: "Có mặt", val: data.presentCount },
    { variant: "warning", label: "Vắng phép", val: data.excusedCount },
    { variant: "danger", label: "Không phép", val: data.unexcusedCount },
  ];

  if (typeof lateCount === "number" && lateCount > 0) {
    stats.push({ variant: "honor", label: "Đi trễ", val: lateCount });
  }

  return (
    <div
      className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 bg-[var(--bg-surface)] p-3 rounded-[var(--r-xl)] border border-[var(--rule)]"
      onClick={(e) => e.stopPropagation()}
    >
      <Tabs
        items={MODE_TABS}
        value={mode}
        onChange={onModeChange}
        variant="pill"
        ariaLabel="Chế độ tương tác sơ đồ lớp"
      />

      <div className="flex flex-wrap items-center gap-2 w-full md:w-auto md:justify-end">
        {stats.map((s) => (
          <Badge key={s.label} variant={s.variant} size="md" className="tabular-nums">
            <span className="opacity-80">{s.label}:</span>
            <strong className="font-bold">{s.val}</strong>
          </Badge>
        ))}
      </div>
    </div>
  );
};
