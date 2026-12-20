import React, { useEffect, useRef, useState } from "react";
import { Icons, UICard } from "@/components/lg";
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

  return (
    <UICard as="section">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <Avatar
            src={profile.avatarUrl ?? undefined}
            name={profile.name}
            size="2xl"
          />

          <div className="min-w-0">
            <h2 className="break-words text-ui-large-title text-ink">
              {profile.name}
            </h2>
            <p className="mt-0.5 break-words text-ui-callout text-ink-2">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center lg:gap-6">
          <div className="grid grid-cols-3 gap-4 border-y border-hairline py-3 sm:border-y-0 sm:py-0">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-ui-metric tabular-nums text-ink">
                  {new Intl.NumberFormat("vi-VN").format(stat.value)}
                </p>
                <p className="mt-0.5 whitespace-nowrap text-ui-caption text-ink-2">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2 sm:justify-end">
            {!isOwnProfile && relationshipStatus && (
              <FriendshipButton
                targetUserId={Number(profile.id)}
                targetName={profile.name}
                status={relationshipStatus}
                onStatusChange={onRelationshipChange}
                size="md"
              />
            )}
            <Button
              variant={isOwnProfile ? "primary" : "outline"}
              size="md"
              onClick={handleShare}
              leftIcon={
                copied ? <Icons.Check size={16} /> : <Icons.Link size={16} />
              }
              className="flex-1 sm:flex-none"
            >
              {copied ? "Đã sao chép" : "Chia sẻ hồ sơ"}
            </Button>
          </div>
        </div>
      </div>
    </UICard>
  );
};
