import React, { useState } from "react";
import { Link as LinkIcon, Check } from "lucide-react";
import type { UserProfile } from "@/features/profile/types";
import { FriendshipButton, type FriendshipStatusType } from "@features/friend";
import { Avatar } from "@shared/components/ui/Avatar";
import { Button } from "@shared/components/ui/Button";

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
  const numFmt = new Intl.NumberFormat("vi-VN");

  const handleShare = () => {
    void navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const subtitle =
    [profile.major, profile.school].filter(Boolean).join(" · ") ||
    `@${profile.username}`;

  return (
    <section className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--rule)] p-6 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 text-center sm:text-left min-w-0">
          <Avatar
            src={profile.avatarUrl}
            name={profile.name}
            size="2xl"
            shape="rounded"
          />
          <div className="min-w-0">
            <h1 className="text-[22px] font-semibold text-[var(--ink-1)] tracking-[-0.02em] break-words">
              {profile.name}
            </h1>
            <p className="text-[14px] text-[var(--ink-2)] mt-0.5 break-words">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0">
          <dl className="flex items-center gap-6 px-2">
            <div className="text-center">
              <dd className="text-[20px] font-semibold text-[var(--ink-1)] tabular-nums leading-6">
                {numFmt.format(profile.stats?.documents ?? 0)}
              </dd>
              <dt className="text-[12px] text-[var(--ink-3)] mt-0.5">Tài liệu</dt>
            </div>
            <div className="text-center">
              <dd className="text-[20px] font-semibold text-[var(--ink-1)] tabular-nums leading-6">
                {numFmt.format(profile.stats?.downloads ?? 0)}
              </dd>
              <dt className="text-[12px] text-[var(--ink-3)] mt-0.5">Lượt tải</dt>
            </div>
            <div className="text-center">
              <dd className="text-[20px] font-semibold text-[var(--ink-1)] tabular-nums leading-6">
                {numFmt.format(profile.stats?.groups ?? 0)}
              </dd>
              <dt className="text-[12px] text-[var(--ink-3)] mt-0.5">Nhóm học</dt>
            </div>
          </dl>

          <div className="flex items-center gap-2">
            {!isOwnProfile && profile.relationshipStatus ? (
              <FriendshipButton
                targetUserId={profile.id}
                status={profile.relationshipStatus}
                onStatusChange={(next) => onRelationshipChange?.(next)}
                size="md"
              />
            ) : null}

            <Button variant="secondary" size="sm" onClick={handleShare}>
              {copied ? (
                <Check size={14} className="text-[var(--green-text)]" aria-hidden="true" />
              ) : (
                <LinkIcon size={14} aria-hidden="true" />
              )}
              <span>{copied ? "Đã sao chép" : "Chia sẻ"}</span>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
