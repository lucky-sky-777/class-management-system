import React from "react";
import { useNavigate } from "react-router-dom";
import { Icons } from "@/components/lg";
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
    <article className="flex flex-col justify-between gap-3 px-4 py-3 transition-colors duration-fast hover:bg-canvas-subtle sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar
          src={user.avatar_url ?? undefined}
          name={displayName}
          size="md"
          onClick={handleOpenProfile}
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <button
              type="button"
              onClick={handleOpenProfile}
              className="max-w-full truncate text-left text-ui-headline text-ink hover:text-accent-strong"
            >
              {displayName}
            </button>
            <span className="truncate text-ui-caption text-ink-3">
              @{user.username}
            </span>
          </div>

          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-ui-caption text-ink-2">
            {(user.major || user.school) && (
              <span className="truncate">
                {[user.major, user.school].filter(Boolean).join(" · ")}
              </span>
            )}
            {mutualCount > 0 && onOpenMutualFriends && (
              <button
                type="button"
                onClick={() => onOpenMutualFriends(user.id, displayName)}
                className="inline-flex items-center gap-1 hover:text-accent-strong"
              >
                <Icons.Users size={12} />
                <span className="tabular-nums">{mutualCount} bạn chung</span>
              </button>
            )}
            {subLabel && <span>{subLabel}</span>}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-end gap-1.5">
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
            className="ws-icon-btn lg-hit hover:text-danger-text"
          >
            <Icons.Trash size={16} />
          </button>
        )}
      </div>
    </article>
  );
};
