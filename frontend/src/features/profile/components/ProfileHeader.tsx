import React, { useState } from "react";
import { Link as LinkIcon, Check } from "lucide-react";
import type { UserProfile } from "@/features/profile/types";
import { FriendshipButton, type FriendshipStatusType } from "@features/friend";
import { Avatar } from "@shared/components/ui/Avatar";
import { formatNumber } from "@shared/utils/format";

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

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const subtitle =
    [profile.major, profile.school].filter(Boolean).join(" · ") ||
    `@${profile.username}`;

  return (
    <header className="surface-card p-6 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Identity */}
        <div className="flex items-center gap-4 min-w-0">
          <Avatar
            src={profile.avatarUrl}
            name={profile.name}
            size="xl"
          />
          <div className="min-w-0">
            <h1 className="text-[22px] font-semibold text-[var(--ink-1)] tracking-[-0.02em] truncate">
              {profile.name}
            </h1>
            <p className="text-[13.5px] text-[var(--ink-2)] mt-0.5 truncate">
              {subtitle}
            </p>
            <div className="flex items-center gap-4 mt-2.5 text-[12.5px] text-[var(--ink-3)] flex-wrap">
              <span>
                <strong className="font-semibold text-[var(--ink-1)] tabular-nums">
                  {formatNumber(profile.stats?.documents)}
                </strong>{" "}
                tài liệu
              </span>
              <span>
                <strong className="font-semibold text-[var(--ink-1)] tabular-nums">
                  {formatNumber(profile.stats?.downloads)}
                </strong>{" "}
                lượt tải
              </span>
              <span>
                <strong className="font-semibold text-[var(--ink-1)] tabular-nums">
                  {formatNumber(profile.stats?.groups)}
                </strong>{" "}
                nhóm học
              </span>
              <span>
                <strong className="font-semibold text-[var(--ink-1)] tabular-nums">
                  {formatNumber(profile.stats?.friends)}
                </strong>{" "}
                bạn bè
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {!isOwnProfile && profile.relationshipStatus ? (
            <FriendshipButton
              targetUserId={profile.id}
              status={profile.relationshipStatus}
              onStatusChange={onRelationshipChange}
            />
          ) : null}

          <button
            type="button"
            onClick={handleShare}
            className="btn-ui btn-ui-secondary"
          >
            {copied ? (
              <Check size={15} className="text-[var(--green-text)]" aria-hidden="true" />
            ) : (
              <LinkIcon size={15} strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>{copied ? "Đã sao chép" : "Chia sẻ hồ sơ"}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
