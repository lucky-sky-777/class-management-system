import { Badge, UICard, UISectionHeader, type Tone } from "@/components/lg";
import { MemberItem } from "./MemberItem";
import type { Member, MemberRole } from "@features/member/types";
import type { FriendshipStatusType } from "@features/friend";

interface GroupSectionProps {
  title: string;
  data: Member[];
  tone?: Tone;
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
  tone = "neutral",
  myRole,
  onKick,
  onManagePermissions,
  isPendingSection,
  onRefresh,
  friendStatusMap,
  onFriendStatusChange,
}: GroupSectionProps) => (
  <section>
    <UISectionHeader
      title={title}
      action={
        <Badge tone={tone} dot={false}>
          {data.length} người
        </Badge>
      }
    />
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
        <p className="px-card-ui py-6 text-ui-callout text-ink-2">Danh sách trống</p>
      )}
    </UICard>
  </section>
);
