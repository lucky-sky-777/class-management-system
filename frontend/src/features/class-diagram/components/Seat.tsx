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
        "relative flex h-20 w-16 cursor-pointer flex-col items-center justify-center rounded-lg p-1 transition-colors duration-fast active:scale-[0.97] md:h-24 md:w-20",
        isTeacherView && "rotate-180",
        isSelected
          ? "z-raised scale-105 bg-accent/10 ring-2 ring-accent-strong"
          : student
            ? "bg-surface shadow-hairline hover:ring-1 hover:ring-accent-strong"
            : "border border-dashed border-hairline-strong bg-surface-2 hover:bg-surface-3",
      )}
    >
      {student ? (
        <>
          <span
            aria-hidden="true"
            className={cn(
              "absolute top-1.5 right-1.5 z-raised size-2 rounded-pill ring-1 ring-surface",
              statusInfo?.color ?? "bg-ink-4",
            )}
          />
          <Avatar
            src={student.avatarUrl ?? undefined}
            name={student.name}
            size="sm"
            className="mb-1"
          />
          <span className="line-clamp-2 w-full break-words px-0.5 text-center text-ui-caption leading-tight text-ink">
            {student.name}
          </span>
        </>
      ) : (
        <span className="text-ui-title-2 text-ink-3" aria-hidden="true">
          +
        </span>
      )}
    </button>
  );
};

export const Seat = React.memo(SeatBase);
