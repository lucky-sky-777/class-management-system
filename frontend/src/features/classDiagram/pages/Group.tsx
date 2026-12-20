import type { GroupData } from "@features/classDiagram/types";
import { Seat } from "./Seat";
import { cn } from "@/lib/cn";

interface GroupProps {
  groupData: GroupData;
  isTeacherView: boolean;
  onSeatClick: (groupId: number, deskId: number, positionId: number) => void;
  selectedStudentId: string | null;
}

export const Group = ({
  groupData,
  isTeacherView,
  onSeatClick,
  selectedStudentId,
}: GroupProps) => {
  return (
    <div className="flex w-fit flex-col items-center gap-3 rounded-ui-card border border-hairline bg-surface-2 p-3">
      <div
        className={cn(
          "rounded-pill border border-hairline bg-surface px-4 py-1 text-ui-subhead text-ink-2",
          isTeacherView && "rotate-180",
        )}
      >
        {groupData.name || `Tổ ${groupData.groupId}`}
      </div>

      <div className="flex flex-col gap-3">
        {groupData.desks.map((desk) => (
          <div
            key={`desk-${desk.deskId}`}
            className="grid grid-cols-4 gap-2 rounded-ui-control bg-surface-3 p-1.5"
          >
            {desk.positions.map((pos) => (
              <Seat
                key={`pos-${pos.positionId}`}
                student={pos.student}
                isSelected={selectedStudentId === pos.student?.id}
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
