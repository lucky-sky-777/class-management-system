import { MemberItem } from "./MemberItem";
import type { Member, MemberRole } from "@features/member/types";
import type { FriendshipStatusType } from "@features/friend";

interface GroupSectionProps {
  title: string;
  data: Member[];
  borderColor?: string;
  textColor?: string;
  myRole: MemberRole | "OWNER";
  onUpdateRole?: (userId: number, currentRole: MemberRole) => void;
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
  myRole,
  onKick,
  onManagePermissions,
  isPendingSection,
  onRefresh,
  friendStatusMap,
  onFriendStatusChange,
}: GroupSectionProps) => (
  <section className="space-y-2.5">
    <div className="flex items-baseline justify-between">
      <h2 className="text-[13px] font-semibold text-[var(--ink-2)]">
        {title}
      </h2>
      <span className="text-[12px] text-[var(--ink-3)] tabular-nums">
        {data.length} người
      </span>
    </div>

    <div className="surface-card divide-y divide-[var(--rule)] overflow-hidden">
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
        <p className="text-[13px] text-[var(--ink-3)] py-6 px-4 text-center">
          Chưa có thành viên nào trong nhóm này.
        </p>
      )}
    </div>
  </section>
);
