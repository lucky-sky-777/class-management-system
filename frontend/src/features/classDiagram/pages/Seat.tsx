import type { StudentSeat } from "@features/classDiagram/types";
import { Avatar } from "@shared/components/ui/Avatar";

interface SeatProps {
  student: StudentSeat | null;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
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
        return "bg-[var(--green)]";
      case "absent_excused":
        return "bg-[var(--amber)]";
      case "absent_unexcused":
        return "bg-[var(--red)]";
      case "late":
        return "bg-[var(--teal)]";
      default:
        return "bg-[var(--ink-4)]";
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={student ? `Ghế của ${student.name}` : "Ghế trống"}
      className={`relative w-16 h-20 md:w-20 md:h-24 rounded-[var(--r-xl)] flex flex-col items-center justify-center p-1 cursor-pointer transition-[transform,border-color,background-color,box-shadow] duration-150 ${
        isTeacherView ? "rotate-180" : ""
      } ${
        isSelected
          ? "scale-105 z-20 bg-[var(--primary-fill)] border-2 border-[var(--primary)] ring-2 ring-[var(--primary-border)] shadow-[var(--shadow-md)]"
          : student
            ? "border border-[var(--rule-md)] bg-[var(--bg-surface)] hover:border-[var(--primary)] shadow-[var(--shadow-xs)]"
            : "border border-dashed border-[var(--rule-md)] bg-[var(--bg-surface-2)] hover:bg-[var(--bg-surface)]"
      }`}
    >
      {student ? (
        <>
          <span
            className={`absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full border border-[var(--bg-surface)] z-10 ${getStatusColor()}`}
            aria-hidden="true"
          />
          <div className="mb-1 shrink-0">
            <Avatar src={student.avatarUrl} name={student.name} size="sm" />
          </div>
          <span className="text-[10px] font-semibold text-[var(--ink-1)] text-center leading-tight line-clamp-2 w-full px-1">
            {student.name}
          </span>
        </>
      ) : (
        <span className="text-[var(--ink-4)] text-xl font-light" aria-hidden="true">
          +
        </span>
      )}
    </button>
  );
};
