import { MemberItem } from "./MemberItem";
import type { Member, MemberRole } from "@features/member/types";
import type { FriendshipStatusType } from "@features/friend";

interface GroupSectionProps {
  title: string;
  data: Member[];
  accentClass?: string;
  borderColor?: string;
  textColor?: string;
  myRole: MemberRole | "OWNER";
  onKick?: (userId: number) => void;
  onManagePermissions?: (member: Member) => void;
  isPendingSection?: boolean;
  onRefresh: (silent?: boolean) => void;
  friendStatusMap?: Record<number, FriendshipStatusType>;
  onFriendStatusChange?: (userId: number, status: FriendshipStatusType) => void;
}

export const GroupSection = ({
  title,
  data,
  accentClass = "text-[var(--ink-1)] border-[var(--rule-md)]",
  borderColor,
  textColor,
  myRole,
  onKick,
  onManagePermissions,
  isPendingSection,
  onRefresh,
  friendStatusMap,
  onFriendStatusChange,
}: GroupSectionProps) => (
  <section className="space-y-3">
    <div
      className={`flex justify-between items-center border-b pb-2.5 ${accentClass}`}
      style={borderColor ? { borderColor } : undefined}
    >
      <h2
        className="text-sm font-bold uppercase tracking-wider"
        style={textColor ? { color: textColor } : undefined}
      >
        {title}
      </h2>
      <span className="text-xs font-medium text-[var(--ink-3)] tabular-nums">
        {data.length} người
      </span>
    </div>

    <div className="rounded-[var(--r-xl)] border border-[var(--rule)] bg-[var(--bg-surface)] divide-y divide-[var(--rule)] overflow-hidden">
      {data.length > 0 ? (
        data.map((m) => (
          <MemberItem
            key={m.requestId || m.userId}
            member={m}
            myRole={myRole}
            onKick={onKick}
            onManagePermissions={onManagePermissions}
            isPending={isPendingSection}
            onRefresh={onRefresh}
            friendshipStatus={friendStatusMap?.[Number(m.userId)]}
            onFriendStatusChange={onFriendStatusChange}
          />
        ))
      ) : (
        <p className="text-sm text-[var(--ink-3)] py-6 px-4 text-center">
          Danh sách trống
        </p>
      )}
    </div>
  </section>
);
