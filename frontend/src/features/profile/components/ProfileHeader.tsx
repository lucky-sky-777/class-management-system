import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import * as Icons from "@/components/lg/icons";
import { Avatar, Button } from "@shared/components/ui";
import { FriendshipButton, type FriendshipStatusType } from "@features/friend";
import type { UserProfile } from "@/features/profile/types";

interface ProfileHeaderProps {
  profile: UserProfile;
  isOwnProfile?: boolean;
  onEditProfile?: () => void;
  onRelationshipChange?: (status: FriendshipStatusType) => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  profile,
  isOwnProfile = true,
  onEditProfile,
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
    <section className="rounded-[10px] border border-hairline bg-surface p-5 shadow-elev-1 sm:p-6">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <Avatar
            src={profile.avatarUrl ?? undefined}
            name={profile.name}
            size="2xl"
          />

          <div className="min-w-0 space-y-1">
            <h1 className="break-words text-2xl font-semibold tracking-tight text-ink">
              {profile.name}
            </h1>
            <p className="text-xs text-ink-3">@{profile.username}</p>
            <p className="break-words text-sm text-ink-2">{subtitle}</p>
          </div>
        </div>

        <div className="flex flex-col items-stretch gap-4 lg:items-end">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start lg:justify-end">
            {isOwnProfile ? (
              <>
                {onEditProfile && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={onEditProfile}
                    leftIcon={<Icons.Edit size={15} />}
                  >
                    Chỉnh sửa hồ sơ
                  </Button>
                )}
                <Link to="/change-password">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Icons.Key size={15} />}
                  >
                    Đổi mật khẩu
                  </Button>
                </Link>
              </>
            ) : (
              relationshipStatus && (
                <FriendshipButton
                  targetUserId={Number(profile.id)}
                  targetName={profile.name}
                  status={relationshipStatus}
                  onStatusChange={onRelationshipChange}
                  size="md"
                />
              )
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

          <div className="grid grid-cols-3 divide-x divide-hairline rounded-lg border border-hairline bg-surface-2/60 px-2 py-2.5">
            {stats.map((stat) => (
              <div key={stat.label} className="px-4 text-center">
                <p className="text-lg font-semibold tabular-nums text-ink">
                  {fmt.format(stat.value)}
                </p>
                <p className="whitespace-nowrap text-[11px] font-medium text-ink-3">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
