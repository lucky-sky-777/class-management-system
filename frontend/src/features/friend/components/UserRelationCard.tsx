import React from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, Users } from "lucide-react";
import { Avatar } from "@shared/components/ui/Avatar";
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
  const openProfile = () => navigate(`/profile/${user.id}`);

  return (
    <div className="px-4 py-3.5 flex items-center justify-between gap-4 hover:bg-[var(--bg-surface-2)]/60 transition-colors">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <Avatar
          src={user.avatar_url ?? undefined}
          name={displayName}
          size="md"
          onClick={openProfile}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={openProfile}
              className="text-left text-[14px] font-semibold text-[var(--ink-1)] hover:text-[var(--accent-text)] transition-colors truncate"
            >
              {displayName}
            </button>
            <span className="text-[12px] text-[var(--ink-3)] truncate hidden sm:inline">
              @{user.username}
            </span>
          </div>

          <div className="flex items-center gap-2 text-[12px] text-[var(--ink-2)] mt-0.5 flex-wrap">
            {user.major || user.school ? (
              <span className="truncate">
                {[user.major, user.school].filter(Boolean).join(" · ")}
              </span>
            ) : (
              <span className="sm:hidden text-[var(--ink-3)]">@{user.username}</span>
            )}

            {mutualCount > 0 && onOpenMutualFriends ? (
              <button
                type="button"
                onClick={() => onOpenMutualFriends(user.id, displayName)}
                className="inline-flex items-center gap-1 text-[var(--ink-3)] hover:text-[var(--accent-text)] transition-colors tabular-nums"
              >
                <Users size={12} aria-hidden="true" />
                <span>{mutualCount} bạn chung</span>
              </button>
            ) : null}

            {subLabel ? (
              <span className="text-[var(--ink-3)]">{subLabel}</span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <FriendshipButton
          targetUserId={user.id}
          status={status}
          onStatusChange={(nextStatus) => onStatusChange(user.id, nextStatus)}
          size="sm"
        />
        {onRemoveFollower ? (
          <button
            type="button"
            onClick={() => onRemoveFollower(user.id)}
            disabled={isRemovingFollower}
            aria-label={`Gỡ người theo dõi ${displayName}`}
            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-colors disabled:opacity-50"
          >
            <Trash2 size={14} strokeWidth={1.75} />
          </button>
        ) : null}
      </div>
    </div>
  );
};
