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
    <div className="flex w-fit flex-col items-center gap-3 rounded-ui-card border border-hairline bg-canvas-subtle p-3">
      <div
        className={`rounded-full border border-hairline bg-surface px-3.5 py-1 text-xs font-semibold text-ink ${
          isTeacherView ? "rotate-180" : ""
        }`}
      >
        {groupData.name || `Tổ ${groupData.groupId}`}
      </div>

      <div className="flex flex-col gap-2.5">
        {groupData.desks.map((desk) => (
          <div
            key={`desk-${desk.deskId}`}
            className="grid grid-cols-4 gap-2 rounded-ui-control border border-hairline bg-surface-3/70 p-1.5"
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
