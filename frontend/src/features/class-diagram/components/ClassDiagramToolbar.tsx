import { Badge, Card, Tabs, type BadgeVariant, type TabItem } from "@shared/components/ui";
import type { ClassDiagramData } from "@features/class-diagram/types";

interface ClassDiagramToolbarProps {
  canEdit: boolean;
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
  canEdit,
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
    stats.push({ variant: "info", label: "Đi trễ", val: lateCount });
  }

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <Card
        as="div"
        className="flex flex-col items-start justify-between gap-3 p-3 md:flex-row md:items-center"
      >
        <Tabs
          items={canEdit ? MODE_TABS : MODE_TABS.slice(0, 1)}
          value={mode}
          onChange={onModeChange}
          variant="segmented"
          ariaLabel="Chế độ tương tác sơ đồ lớp"
        />

        <div className="flex w-full flex-wrap items-center gap-2 md:w-auto md:justify-end">
          {stats.map((s) => (
            <Badge key={s.label} variant={s.variant} dot className="tabular-nums">
              <span>{s.label}:</span>
              <span className="font-semibold">{s.val}</span>
            </Badge>
          ))}
        </div>
      </Card>
    </div>
  );
};
