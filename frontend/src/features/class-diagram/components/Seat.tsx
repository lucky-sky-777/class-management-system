import React from "react";
import { cn } from "@/lib/cn";
import { Avatar } from "@shared/components/ui";
import type { StudentSeat } from "@features/class-diagram/types";

interface SeatProps {
  student: StudentSeat | null;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  isTeacherView: boolean;
  isSelected?: boolean;
}

const STATUS_META: Record<string, { color: string; label: string }> = {
  present: { color: "bg-success", label: "Có mặt" },
  absent_excused: { color: "bg-warning", label: "Vắng có phép" },
  absent_unexcused: { color: "bg-danger", label: "Vắng không phép" },
  late: { color: "bg-info", label: "Đi trễ" },
};

const SeatBase = ({
  student,
  onClick,
  isTeacherView,
  isSelected,
}: SeatProps) => {
  const statusInfo = student ? STATUS_META[student.status] : null;
  const ariaLabel = student
    ? `${student.name}${statusInfo ? ` — ${statusInfo.label}` : ""}`
    : "Chỗ ngồi trống";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={Boolean(isSelected)}
      className={cn(
        "relative flex h-20 w-16 cursor-pointer flex-col items-center justify-center rounded-ui-control p-1 transition-all md:h-24 md:w-20",
        isTeacherView && "rotate-180",
        isSelected
          ? "z-10 scale-105 border-2 border-accent-strong bg-accent/[0.1]"
          : student
            ? "border border-hairline bg-surface hover:border-accent-strong"
            : "border border-dashed border-hairline-strong bg-canvas-subtle hover:bg-surface-3",
      )}
    >
      {student ? (
        <>
          <span
            aria-hidden="true"
            className={cn(
              "absolute top-1.5 right-1.5 z-10 size-2 rounded-full ring-1 ring-surface",
              statusInfo?.color ?? "bg-ink-3",
            )}
          />
          <Avatar
            src={student.avatarUrl ?? undefined}
            name={student.name}
            size="sm"
            className="mb-1"
          />
          <span className="line-clamp-2 w-full break-words px-0.5 text-center text-[11px] font-medium leading-tight text-ink">
            {student.name}
          </span>
        </>
      ) : (
        <span className="text-lg font-medium text-ink-3" aria-hidden="true">
          +
        </span>
      )}
    </button>
  );
};

export const Seat = React.memo(SeatBase);
