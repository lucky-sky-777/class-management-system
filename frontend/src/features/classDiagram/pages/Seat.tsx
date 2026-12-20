import type { StudentSeat } from "@features/classDiagram/types";
import { Avatar } from "@shared/components/ui/Avatar";
import { cn } from "@/lib/cn";

interface SeatProps {
  student: StudentSeat | null;
  onClick: (e: React.MouseEvent<HTMLDivElement>) => void;
  isTeacherView: boolean;
  isSelected?: boolean;
}

export const Seat = ({ student, onClick, isTeacherView, isSelected }: SeatProps) => {
  const getStatusColor = () => {
    if (!student) return "bg-transparent";
    switch (student.status) {
      case "present":
        return "bg-success";
      case "absent_excused":
        return "bg-warning";
      case "absent_unexcused":
        return "bg-danger";
      case "late":
        return "bg-accent";
      default:
        return "bg-ink-4";
    }
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        "relative flex h-20 w-16 cursor-pointer flex-col items-center justify-center rounded-ui-control p-1 transition-all duration-base md:h-24 md:w-20",
        isTeacherView && "rotate-180",
        isSelected
          ? "z-raised scale-110 bg-accent/10 shadow-[inset_0_0_0_2px_rgb(var(--lg-accent-strong)),0_0_0_4px_rgb(var(--lg-accent)/0.2)]"
          : student
            ? "border border-hairline-strong bg-surface shadow-elev-1 hover:scale-105"
            : "border border-dashed border-hairline-strong bg-surface-2 hover:scale-105 hover:bg-surface-3",
      )}
    >
      {student ? (
        <>
          <span
            className={cn(
              "absolute right-1 top-1 z-raised size-2.5 rounded-pill border border-surface",
              getStatusColor(),
            )}
          />
          <Avatar src={student.avatarUrl ?? undefined} name={student.name} size="sm" />
          <div className="mt-1 line-clamp-2 w-full px-0.5 text-center text-ui-caption leading-tight text-ink">
            {student.name}
          </div>
        </>
      ) : (
        <span className="text-ui-title-2 font-light text-ink-3">+</span>
      )}
    </div>
  );
};
