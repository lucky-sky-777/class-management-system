import { MemberItem } from "./MemberItem";
import { UICard } from "@/components/lg";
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
  myRole,
  onKick,
  onManagePermissions,
  isPendingSection,
  onRefresh,
  friendStatusMap,
  onFriendStatusChange,
}: GroupSectionProps) => (
  <section className="space-y-2.5">
    <div className="flex items-center justify-between gap-2 px-1">
      <h2 className="text-ui-subhead text-ink-2">{title}</h2>
      <span className="text-ui-caption tabular-nums text-ink-2">
        {data.length} người
      </span>
    </div>

    <UICard padded={false} className="divide-y divide-hairline overflow-hidden">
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
        <p className="px-4 py-6 text-center text-ui-callout text-ink-2">
          Danh sách trống
        </p>
      )}
    </UICard>
  </section>
);
