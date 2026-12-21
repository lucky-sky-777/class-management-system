import React, { useEffect, useRef, useState } from "react";
import { Icons } from "@/components/lg";
import { Avatar, Button } from "@shared/components/ui";
import { FriendshipButton, type FriendshipStatusType } from "@features/friend";
import type { UserProfile } from "@/features/profile/types";

interface ProfileHeaderProps {
  profile: UserProfile;
  isOwnProfile?: boolean;
  onRelationshipChange?: (status: FriendshipStatusType) => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  profile,
  isOwnProfile = true,
  onRelationshipChange,
}) => {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard denied silently
    }
  };

  const subtitle =
    [profile.major, profile.school].filter(Boolean).join(" · ") ||
    profile.title ||
    "Thành viên cộng đồng học tập";

  const stats = [
    { label: "Tài liệu", value: profile.stats?.documents ?? 0 },
    { label: "Lượt tải", value: profile.stats?.downloads ?? 0 },
    { label: "Nhóm học", value: profile.stats?.groups ?? 0 },
  ];

  const relationshipStatus = profile.relationshipStatus;
  const fmt = new Intl.NumberFormat("vi-VN");

  return (
    <section className="overflow-hidden rounded-ui-card border border-hairline bg-surface">
      <div className="space-y-4 p-5">
        <div className="flex items-center gap-3.5">
          <Avatar
            src={profile.avatarUrl ?? undefined}
            name={profile.name}
            size="xl"
          />

          <div className="min-w-0 flex-1">
            <h1 className="break-words text-ui-title-2 text-ink">
              {profile.name}
            </h1>
            {profile.username && (
              <p className="truncate text-ui-caption text-ink-3">
                @{profile.username}
              </p>
            )}
            <p className="mt-1 break-words text-ui-callout text-ink-2">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isOwnProfile && relationshipStatus && (
            <FriendshipButton
              targetUserId={Number(profile.id)}
              targetName={profile.name}
              status={relationshipStatus}
              onStatusChange={onRelationshipChange}
              size="md"
              className="flex-1"
            />
          )}
          <Button
            variant={isOwnProfile ? "outline" : "secondary"}
            size="sm"
            fullWidth={isOwnProfile}
            onClick={handleShare}
            leftIcon={
              copied ? <Icons.Check size={15} /> : <Icons.Link size={15} />
            }
          >
            {copied ? "Đã sao chép liên kết" : "Chia sẻ hồ sơ"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 divide-x divide-hairline border-t border-hairline bg-canvas-subtle">
        {stats.map((stat) => (
          <div key={stat.label} className="px-2 py-3 text-center">
            <p className="text-ui-title-2 tabular-nums text-ink">
              {fmt.format(stat.value)}
            </p>
            <p className="mt-0.5 text-ui-caption text-ink-2">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
