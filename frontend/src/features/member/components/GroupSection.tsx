import { MemberItem } from "./MemberItem";
import { Card } from "@shared/components/ui";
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
  <section className="space-y-2">
    <div className="flex items-center justify-between gap-2 px-0.5">
      <h2 className="text-xs font-semibold text-ink-2">{title}</h2>
      <span className="text-xs tabular-nums text-ink-3">
        {data.length} người
      </span>
    </div>

    <Card className="divide-y divide-hairline">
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
        <p className="px-4 py-6 text-center text-xs text-ink-3">
          Danh sách trống
        </p>
      )}
    </Card>
  </section>
);
