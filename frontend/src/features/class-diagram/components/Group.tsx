import React from "react";
import type { GroupData } from "@features/class-diagram/types";
import { Seat } from "./Seat";

interface GroupProps {
  groupData: GroupData;
  isTeacherView: boolean;
  onSeatClick: (groupId: number, deskId: number, positionId: number) => void;
  selectedStudentId: string | null;
}

const GroupBase = ({
  groupData,
  isTeacherView,
  onSeatClick,
  selectedStudentId,
}: GroupProps) => {
  return (
    <div className="bg-[var(--bg-surface-2)] p-3 rounded-[var(--r-xl)] border border-[var(--rule-md)] flex flex-col items-center gap-3 w-fit">
      <div
        className={`px-3.5 py-1 bg-[var(--bg-surface)] border border-[var(--rule)] rounded-full text-xs font-bold text-[var(--ink-1)] uppercase tracking-wide ${
          isTeacherView ? "rotate-180" : ""
        }`}
      >
        {groupData.name || `Tổ ${groupData.groupId}`}
      </div>

      <div className="flex flex-col gap-2.5">
        {groupData.desks.map((desk) => (
          <div
            key={`desk-${desk.deskId}`}
            className="grid grid-cols-4 gap-2 p-1.5 bg-[var(--bg-surface-3)] rounded-[var(--r-lg)]"
          >
            {desk.positions.map((pos) => (
              <Seat
                key={`pos-${pos.positionId}`}
                student={pos.student}
                isSelected={Boolean(pos.student && selectedStudentId === pos.student.id)}
                isTeacherView={isTeacherView}
                onClick={(e) => {
                  e.stopPropagation();
                  onSeatClick(groupData.groupId, desk.deskId, pos.positionId);
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const Group = React.memo(GroupBase);
