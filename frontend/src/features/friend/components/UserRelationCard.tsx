import React from "react";
import { useNavigate } from "react-router-dom";
import { Button, Icons, UICard } from "@/components/lg";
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

  const handleOpenProfile = () => {
    navigate(`/profile/${user.id}`);
  };

  return (
    <UICard className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar
          src={user.avatar_url ?? undefined}
          name={displayName}
          size="lg"
          onClick={handleOpenProfile}
        />

        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={handleOpenProfile}
            className="block max-w-full truncate text-left text-ui-headline text-ink transition-colors hover:text-accent-strong"
          >
            {displayName}
          </button>
          <p className="truncate text-ui-subhead text-ink-2">@{user.username}</p>

          {(user.major || user.school) && (
            <p className="mt-0.5 flex items-center gap-1 truncate text-ui-caption text-ink-2">
              <Icons.AcademicCap size={14} className="shrink-0" />
              <span className="truncate">
                {[user.major, user.school].filter(Boolean).join(" · ")}
              </span>
            </p>
          )}

          {(mutualCount > 0 && onOpenMutualFriends) || subLabel ? (
            <div className="mt-1 flex flex-wrap items-center gap-2">
              {mutualCount > 0 && onOpenMutualFriends && (
                <button
                  type="button"
                  onClick={() => onOpenMutualFriends(user.id, displayName)}
                  className="inline-flex items-center gap-1 text-ui-caption text-ink-2 transition-colors hover:text-accent-strong"
                >
                  <Icons.Users size={12} />
                  <span>{mutualCount} bạn chung</span>
                </button>
              )}
              {subLabel && <span className="text-ui-caption text-ink-2">{subLabel}</span>}
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <FriendshipButton
          targetUserId={user.id}
          status={status}
          onStatusChange={(nextStatus) => onStatusChange(user.id, nextStatus)}
          size="sm"
        />
        {onRemoveFollower && (
          <Button
            type="button"
            variant="ghost"
            size="icon-ui"
            onClick={() => onRemoveFollower(user.id)}
            disabled={isRemovingFollower}
            aria-label="Gỡ người theo dõi này"
            className="text-ink-2 hover:text-danger-text"
          >
            <Icons.Trash size={16} />
          </Button>
        )}
      </div>
    </UICard>
  );
};
