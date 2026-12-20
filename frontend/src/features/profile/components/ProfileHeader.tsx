import React, { useEffect, useRef, useState } from "react";
import {
  Link as LinkIcon,
  Check,
  FileText,
  Download,
  Users,
} from "lucide-react";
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
    {
      label: "Tài liệu",
      value: profile.stats?.documents ?? 0,
      icon: FileText,
      iconClass: "text-[var(--primary)]",
    },
    {
      label: "Lượt tải",
      value: profile.stats?.downloads ?? 0,
      icon: Download,
      iconClass: "text-[var(--sky)]",
    },
    {
      label: "Nhóm học",
      value: profile.stats?.groups ?? 0,
      icon: Users,
      iconClass: "text-[var(--green)]",
    },
  ];

  const relationshipStatus = profile.relationshipStatus;

  return (
    <div className="rounded-[var(--r-xl)] border border-[var(--rule)] bg-[var(--bg-surface)] overflow-hidden">
      {/* Subtle academic cover */}
      <div
        aria-hidden="true"
        className="h-32 sm:h-40 bg-gradient-to-br from-[#1E3A8A] via-[#2563EB] to-[#0284C7] relative"
      >
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1.5px 1.5px, #FFFFFF 1px, transparent 0)",
            backgroundSize: "22px 22px",
          }}
        />
      </div>

      <div className="px-5 sm:px-6 pb-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          {/* Avatar + Identity */}
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 -mt-12 sm:-mt-14 relative z-10 text-center sm:text-left min-w-0">
            <div className="rounded-2xl p-1 bg-[var(--bg-surface)] shadow-[var(--shadow-sm)] shrink-0">
              <Avatar
                src={profile.avatarUrl ?? undefined}
                name={profile.name}
                size="2xl"
                shape="rounded"
                className="w-24 h-24 sm:w-28 sm:h-28 text-2xl sm:text-3xl"
              />
            </div>

            <div className="pb-1 min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-[var(--ink-1)] tracking-tight break-words">
                {profile.name}
              </h1>
              <p className="text-sm text-[var(--ink-2)] mt-0.5 break-words">
                {subtitle}
              </p>
            </div>
          </div>

          {/* Stats + Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 lg:gap-4 shrink-0">
            <div className="grid grid-cols-3 gap-2">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="px-3 sm:px-4 py-2.5 rounded-[var(--r-lg)] bg-[var(--bg-surface-2)] border border-[var(--rule)] text-center min-w-[78px]"
                  >
                    <div className="flex items-center justify-center gap-1.5 text-[var(--ink-1)] font-bold text-base sm:text-lg tabular-nums leading-tight">
                      <Icon
                        size={14}
                        className={`shrink-0 ${stat.iconClass}`}
                        aria-hidden="true"
                      />
                      <span>
                        {new Intl.NumberFormat("vi-VN").format(stat.value)}
                      </span>
                    </div>
                    <p className="text-[11px] font-medium text-[var(--ink-3)] mt-0.5 whitespace-nowrap">
                      {stat.label}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 justify-center sm:justify-end">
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
                  copied ? (
                    <Check size={15} aria-hidden="true" />
                  ) : (
                    <LinkIcon size={15} aria-hidden="true" />
                  )
                }
                className="flex-1 sm:flex-none"
              >
                {copied ? "Đã sao chép" : "Chia sẻ hồ sơ"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
