import React from "react";
import { useNavigate } from "react-router-dom";
import { userProfilePath } from "@app/router/paths";
import { Icons } from "@shared/components/icons";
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
    navigate(userProfilePath(user.id));
  };

  return (
    <article className="flex flex-col justify-between gap-3.5 rounded-ui-card border border-hairline bg-surface p-4 transition-colors hover:border-hairline-strong sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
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
            className="block max-w-full cursor-pointer truncate text-left text-sm font-semibold text-ink hover:text-accent-strong"
          >
            {displayName}
          </button>
          <p className="truncate text-xs text-ink-2">@{user.username}</p>

          {(user.major || user.school) && (
            <p className="flex min-w-0 items-center gap-1.5 pt-0.5 text-xs text-ink-2">
              <Icons.AcademicCap size={13} className="shrink-0 text-ink-3" />
              <span className="truncate">
                {[user.major, user.school].filter(Boolean).join(" · ")}
              </span>
            </p>
          )}

          {(mutualCount > 0 || subLabel) && (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {mutualCount > 0 && onOpenMutualFriends && (
                <button
                  type="button"
                  onClick={() => onOpenMutualFriends(user.id, displayName)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs text-ink-2 transition-colors hover:text-accent-strong"
                >
                  <Icons.Users size={13} className="text-ink-3" />
                  <span className="tabular-nums">{mutualCount} bạn chung</span>
                </button>
              )}
              {subLabel && (
                <span className="text-xs text-ink-2">{subLabel}</span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-end gap-1.5 border-t border-hairline pt-2.5 sm:border-t-0 sm:pt-0">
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
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-danger/[0.12] hover:text-danger-text disabled:opacity-40"
          >
            <Icons.Trash size={15} />
          </button>
        )}
      </div>
    </article>
  );
};
