import React, { useState } from "react";
import { Button, Icons, UICard } from "@/components/lg";
import { Avatar } from "@shared/components/ui/Avatar";
import type { UserProfile } from "@/features/profile/types";
import type { FriendshipStatusType } from "@features/friend";

interface ProfileHeaderProps {
  profile: UserProfile;
  isOwnProfile?: boolean;
  onRelationshipChange?: (status: FriendshipStatusType) => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  profile,
  isOwnProfile = true,
}) => {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const subtitle =
    [profile.major, profile.school].filter(Boolean).join(" · ") ||
    profile.title ||
    "Thành viên cộng đồng học tập";

  return (
    <UICard padded={false} className="overflow-hidden">
      <div className="relative h-28 bg-surface-2 sm:h-36 border-b border-hairline">
        {isOwnProfile && (
          <div className="absolute right-3 top-3">
            <Button type="button" variant="secondary" size="xs">
              <Icons.Photo size={14} />
              <span>Đổi ảnh bìa</span>
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-5 p-card-ui lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-end sm:text-left">
          <div className="-mt-14 shrink-0 rounded-pill ring-4 ring-surface sm:-mt-16">
            <Avatar src={profile.avatarUrl ?? undefined} name={profile.name} size="2xl" />
          </div>

          <div className="min-w-0">
            <h1 className="text-ui-title-1 text-ink">{profile.name}</h1>
            <p className="mt-0.5 text-ui-callout text-ink-2">{subtitle}</p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between lg:justify-end">
          <div className="flex items-center divide-x divide-hairline">
            <div className="px-4 text-center first:pl-0">
              <p className="text-ui-title-2 tabular-nums text-ink">
                {profile.stats?.documents ?? 0}
              </p>
              <p className="text-ui-caption text-ink-2">Tài liệu</p>
            </div>
            <div className="px-4 text-center">
              <p className="text-ui-title-2 tabular-nums text-ink">
                {profile.stats?.downloads ?? 0}
              </p>
              <p className="text-ui-caption text-ink-2">Lượt tải</p>
            </div>
            <div className="px-4 text-center last:pr-0">
              <p className="text-ui-title-2 tabular-nums text-ink">
                {profile.stats?.groups ?? 0}
              </p>
              <p className="text-ui-caption text-ink-2">Nhóm học</p>
            </div>
          </div>

          <Button type="button" variant="secondary" size="ui" onClick={handleShare}>
            {copied ? <Icons.Check size={16} /> : <Icons.LinkIcon size={16} />}
            <span>{copied ? "Đã sao chép" : "Chia sẻ hồ sơ"}</span>
          </Button>
        </div>
      </div>
    </UICard>
  );
};
