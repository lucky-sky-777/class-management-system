import React from "react";
import { Avatar } from "@shared/components/ui";
import type { StudentSeat } from "@features/class-diagram/types";

interface SeatProps {
  student: StudentSeat | null;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  isTeacherView: boolean;
  isSelected?: boolean;
}

const STATUS_META: Record<string, { color: string; label: string }> = {
  present: { color: "bg-[var(--green)]", label: "Có mặt" },
  absent_excused: { color: "bg-[var(--amber)]", label: "Vắng có phép" },
  absent_unexcused: { color: "bg-[var(--red)]", label: "Vắng không phép" },
  late: { color: "bg-[var(--violet)]", label: "Đi trễ" },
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
      className={[
        "relative w-16 h-20 md:w-20 md:h-24 rounded-[var(--r-lg)] flex flex-col items-center justify-center p-1 cursor-pointer",
        "transition-[transform,border-color,background-color,box-shadow] duration-150 ease-[var(--ease-out)] active:scale-[0.96]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
        isTeacherView ? "rotate-180" : "",
        isSelected
          ? "scale-[1.06] z-20 bg-[var(--primary-fill)] border-2 border-[var(--primary)] ring-4 ring-[var(--primary-border)] shadow-[var(--shadow-md)]"
          : student
            ? "border border-[var(--rule-md)] bg-[var(--bg-surface)] hover:border-[var(--primary)] shadow-[var(--shadow-xs)]"
            : "border border-dashed border-[var(--rule-md)] bg-[var(--bg-surface-2)] hover:bg-[var(--bg-surface-3)]",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {student ? (
        <>
          <span
            aria-hidden="true"
            className={`absolute top-1 right-1 w-2.5 h-2.5 rounded-full border border-[var(--bg-surface)] z-10 ${
              statusInfo?.color ?? "bg-[var(--ink-4)]"
            }`}
          />
          <Avatar
            src={student.avatarUrl ?? undefined}
            name={student.name}
            size="sm"
            className="mb-1"
          />
          <span className="text-[10px] font-semibold text-[var(--ink-1)] text-center leading-tight line-clamp-2 w-full px-0.5 break-words">
            {student.name}
          </span>
        </>
      ) : (
        <span className="text-[var(--ink-3)] text-xl font-light" aria-hidden="true">
          +
        </span>
      )}
    </button>
  );
};

export const Seat = React.memo(SeatBase);
