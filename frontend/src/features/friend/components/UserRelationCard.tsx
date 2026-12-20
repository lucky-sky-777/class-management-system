import React from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, Trash2, Users } from "lucide-react";
import { Avatar } from "@shared/components/ui";
import { FriendshipButton } from "./FriendshipButton";
import type { FriendshipStatusType, SocialUserDto } from "../types";

interface UserRelationCardProps {
  user: SocialUserDto;
  status: FriendshipStatusType;
  mutualCount?: number;
  subLabel?: string;
  onStatusChange: (userId: number, newStatus: FriendshipStatusType) => void;
  onOpenMutualFriends?: (userId: number, displayName: string) => void;
  onRemoveFollower?: (userId: number) => void;
  isRemovingFollower?: boolean;
}

export const UserRelationCard: React.FC<UserRelationCardProps> = ({
  user,
  status,
  mutualCount = 0,
  subLabel,
  onStatusChange,
  onOpenMutualFriends,
  onRemoveFollower,
  isRemovingFollower = false,
}) => {
  const navigate = useNavigate();
  const displayName = user.display_name || user.username;

  const handleOpenProfile = () => {
    navigate(`/profile/${user.id}`);
  };

  return (
    <article className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] p-4 hover:border-[var(--rule-md)] transition-[border-color,box-shadow] duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        <Avatar
          src={user.avatar_url ?? undefined}
          name={displayName}
          size="lg"
          onClick={handleOpenProfile}
        />

        <div className="min-w-0 flex-1 space-y-0.5">
          <button
            type="button"
            onClick={handleOpenProfile}
            className="text-left font-semibold text-[15px] text-[var(--ink-1)] hover:text-[var(--primary)] transition-[color] duration-140 truncate block max-w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-[var(--r-xs)]"
          >
            {displayName}
          </button>
          <p className="text-xs text-[var(--ink-3)] truncate">@{user.username}</p>

          {(user.major || user.school) && (
            <p className="pt-0.5 flex items-center gap-1.5 text-xs text-[var(--ink-2)] min-w-0">
              <GraduationCap
                size={12}
                className="shrink-0 text-[var(--ink-3)]"
                aria-hidden="true"
              />
              <span className="truncate">
                {[user.major, user.school].filter(Boolean).join(" · ")}
              </span>
            </p>
          )}

          {(mutualCount > 0 || subLabel) && (
            <div className="flex items-center gap-3 pt-1 flex-wrap">
              {mutualCount > 0 && onOpenMutualFriends && (
                <button
                  type="button"
                  onClick={() => onOpenMutualFriends(user.id, displayName)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-2)] hover:text-[var(--primary)] transition-[color] duration-140 rounded-[var(--r-xs)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  <Users size={12} aria-hidden="true" />
                  <span className="tabular-nums">{mutualCount} bạn chung</span>
                </button>
              )}
              {subLabel && (
                <span className="text-xs text-[var(--ink-3)]">{subLabel}</span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--rule)]">
        <FriendshipButton
          targetUserId={user.id}
          targetName={displayName}
          status={status}
          onStatusChange={(nextStatus) => onStatusChange(user.id, nextStatus)}
          size="sm"
        />
        {onRemoveFollower && (
          <button
            type="button"
            onClick={() => onRemoveFollower(user.id)}
            disabled={isRemovingFollower}
            aria-label={`Gỡ người theo dõi ${displayName}`}
            title="Gỡ người theo dõi này"
            className="h-8 w-8 inline-flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] rounded-[var(--r-md)] transition-[background-color,color] duration-140 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            <Trash2 size={15} aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
};
