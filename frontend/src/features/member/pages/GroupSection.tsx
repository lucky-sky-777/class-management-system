import { MemberItem } from "./MemberItem";
import type { Member, MemberRole } from "@features/member/types";

interface GroupSectionProps {
  title: string;
  data: Member[];
  borderColor: string;
  textColor: string;
  myRole: MemberRole | "OWNER";
  onUpdateRole?: (userId: number, currentRole: MemberRole) => void;
  onKick?: (userId: number) => void;
  onManagePermissions?: (member: Member) => void;
  isPendingSection?: boolean;
  onRefresh: (silent?: boolean) => void;
}

export const GroupSection = ({
  title,
  data,
  borderColor,
  textColor,
  myRole,
  onKick,
  onManagePermissions,
  isPendingSection,
  onRefresh,
}: GroupSectionProps) => (
  <section className="space-y-2">
    <div
      className="flex justify-between items-center border-b pb-2"
      style={{ borderColor }}
    >
      <h2
        className="text-xs font-sans font-bold uppercase tracking-wider"
        style={{ color: textColor }}
      >
        {title}
      </h2>
      <span className="text-xs font-medium text-[var(--ink-3)] tabular-nums">
        {data.length} người
      </span>
    </div>

    {data.length > 0 ? (
      <div className="card divide-y divide-[var(--rule)]">
        {data.map((m) => (
          <MemberItem
            key={m.requestId || m.userId}
            member={m}
            myRole={myRole}
            onKick={onKick}
            onManagePermissions={onManagePermissions}
            isPending={isPendingSection}
            onRefresh={onRefresh}
          />
        ))}
      </div>
    ) : (
      <p className="text-sm text-[var(--ink-3)] py-3 px-1">Danh sách trống</p>
    )}
  </section>
);
