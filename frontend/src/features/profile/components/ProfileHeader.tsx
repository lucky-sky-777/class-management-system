import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { paths } from "@app/router/paths";
import { Icons } from "@shared/components/icons";
import { Avatar, Button, Card } from "@shared/components/ui";
import { FriendshipButton, type FriendshipStatusType } from "@features/friend";
import type { UserProfile } from "@/features/profile/types";

interface ProfileHeaderProps {
  profile: UserProfile;
  isOwnProfile?: boolean;
  onEditClick?: () => void;
  onRelationshipChange?: (status: FriendshipStatusType) => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  profile,
  isOwnProfile = true,
  onEditClick,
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
    <Card as="section" padded>
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <Avatar
            src={profile.avatarUrl ?? undefined}
            name={profile.name}
            size="2xl"
          />

          <div className="min-w-0">
            <h1 className="break-words text-2xl font-semibold tracking-tight text-ink">
              {profile.name}
            </h1>
            <p className="mt-0.5 text-sm text-ink-2">
              {profile.username ? `@${profile.username} · ` : ""}
              {subtitle}
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-5 sm:justify-start">
              {stats.map((stat) => (
                <div key={stat.label} className="flex items-baseline gap-1.5">
                  <span className="text-base font-semibold tabular-nums text-ink">
                    {fmt.format(stat.value)}
                  </span>
                  <span className="text-xs text-ink-2">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-end">
          {!isOwnProfile && relationshipStatus && (
            <FriendshipButton
              targetUserId={Number(profile.id)}
              targetName={profile.name}
              status={relationshipStatus}
              onStatusChange={onRelationshipChange}
              size="md"
            />
          )}

          {isOwnProfile && onEditClick && (
            <Button
              variant="primary"
              size="sm"
              onClick={onEditClick}
              leftIcon={<Icons.Edit size={15} />}
            >
              Chỉnh sửa hồ sơ
            </Button>
          )}

          {isOwnProfile && (
            <Link
              to={paths.password}
              className="inline-flex h-8 items-center gap-1.5 rounded-ui-control border border-hairline bg-surface px-3 text-[13px] font-medium text-ink transition-colors hover:border-hairline-strong hover:bg-canvas-subtle"
            >
              <Icons.Key size={15} className="text-ink-3" />
              <span>Đổi mật khẩu</span>
            </Link>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={handleShare}
            leftIcon={
              copied ? (
                <Icons.Check size={15} className="text-success-text" />
              ) : (
                <Icons.Link size={15} />
              )
            }
          >
            {copied ? "Đã sao chép" : "Chia sẻ"}
          </Button>
        </div>
      </div>
    </Card>
  );
};
