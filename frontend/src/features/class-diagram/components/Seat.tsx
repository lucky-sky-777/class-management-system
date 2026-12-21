import type { StudentSeat } from "@features/class-diagram/types";
import { Avatar } from "@shared/components/ui/Avatar";

interface SeatProps {
  student: StudentSeat | null;
  onClick: (e: React.MouseEvent<HTMLDivElement>) => void;
  isTeacherView: boolean;
  isSelected?: boolean;
}

export const Seat = ({
  student,
  onClick,
  isTeacherView,
  isSelected,
}: SeatProps) => {
  const getStatusColor = () => {
    if (!student) return "bg-transparent";
    switch (student.status) {
      case "present":
        return "bg-[var(--green-text)]";
      case "absent_excused":
        return "bg-[var(--amber-text)]";
      case "absent_unexcused":
        return "bg-[var(--red-text)]";
      case "late":
        return "bg-[var(--ink-3)]";
      default:
        return "bg-[var(--ink-4)]";
    }
  };

  return (
    <div
      onClick={onClick}
      className={`relative w-16 h-20 md:w-20 md:h-24 rounded-[var(--r-card)] flex flex-col items-center justify-center p-1 cursor-pointer transition-colors ${
        isTeacherView ? "rotate-180" : ""
      } ${
        isSelected
          ? "z-raised bg-[var(--accent-subtle)] border-2 border-[var(--accent)] shadow-[var(--shadow-sm)]"
          : student
            ? "border border-[var(--rule-md)] bg-[var(--bg-surface)] hover:border-[var(--rule-lg)] shadow-[var(--shadow-xs)]"
            : "border border-dashed border-[var(--rule-md)] bg-[var(--bg-surface-2)] hover:bg-[var(--bg-surface-3)]"
      }`}
    >
      {student ? (
        <>
          <div
            className={`absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full border border-[var(--bg-surface)] z-raised ${getStatusColor()}`}
          />
          <div className="mb-1 shrink-0">
            <Avatar
              src={student.avatarUrl || undefined}
              name={student.name}
              size="sm"
            />
          </div>
          <div className="text-[11px] font-medium text-[var(--ink-1)] text-center leading-tight line-clamp-2 w-full px-0.5">
            {student.name}
          </div>
        </>
      ) : (
        <div className="text-[var(--ink-4)] text-xl font-light">+</div>
      )}
    </div>
  );
};
