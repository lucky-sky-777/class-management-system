import React from "react";
import { useNavigate } from "react-router-dom";
import * as Icons from "@/components/lg/icons";
import { Avatar, Badge } from "@shared/components/ui";
import { FriendshipButton } from "./FriendshipButton";
import {
  FriendshipStatus,
  type FriendSuggestionDto,
  type FriendshipStatusType,
} from "../types";

interface FriendSuggestionCardProps {
  suggestion: FriendSuggestionDto;
  onStatusChange: (userId: number, newStatus: FriendshipStatusType) => void;
  onDismiss: (userId: number) => void;
  onOpenMutualFriends: (userId: number, displayName: string) => void;
}

export const FriendSuggestionCard: React.FC<FriendSuggestionCardProps> = ({
  suggestion,
  onStatusChange,
  onDismiss,
  onOpenMutualFriends,
}) => {
  const navigate = useNavigate();
  const { user, relationship_status, match_percent, mutual_friend_count, reasons } =
    suggestion;
  const displayName = user.display_name || user.username;
  const isFollower = relationship_status === FriendshipStatus.FOLLOWER;

  const handleNavigateProfile = () => {
    navigate(`/profile/${user.id}`);
  };

  return (
    <article className="relative flex flex-col justify-between gap-3.5 rounded-[10px] border border-hairline bg-surface p-4 shadow-elev-1 transition-colors duration-fast hover:border-hairline-strong">
      <button
        type="button"
        onClick={() => onDismiss(user.id)}
        aria-label={`Ẩn gợi ý ${displayName}`}
        title="Ẩn gợi ý này"
        className="cm-hit absolute top-3 right-3 grid size-7 cursor-pointer place-items-center rounded-md text-ink-3 hover:bg-surface-2 hover:text-ink"
      >
        <Icons.X size={15} />
      </button>

      <div className="min-w-0 space-y-3">
        <div className="flex min-w-0 items-start gap-3 pr-7">
          <Avatar
            src={user.avatar_url ?? undefined}
            name={displayName}
            size="lg"
            onClick={handleNavigateProfile}
          />
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleNavigateProfile}
                className="max-w-full cursor-pointer truncate text-left text-sm font-semibold text-ink hover:text-accent-strong"
              >
                {displayName}
              </button>
              {match_percent > 0 && (
                <Badge variant="neutral" className="tabular-nums">
                  {match_percent}%
                </Badge>
              )}
            </div>
            <p className="truncate text-xs text-ink-3">@{user.username}</p>

            {(user.major || user.school) && (
              <p className="flex min-w-0 items-center gap-1 pt-0.5 text-xs text-ink-2">
                <Icons.AcademicCap size={13} className="shrink-0 text-ink-3" />
                <span className="truncate">
                  {[user.major, user.school].filter(Boolean).join(" · ")}
                </span>
              </p>
            )}
          </div>
        </div>

        {reasons.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {reasons.slice(0, 3).map((reason, idx) => (
              <Badge
                key={reason}
                variant={
                  idx === 0 && isFollower
                    ? "warning"
                    : idx === 0
                      ? "info"
                      : "neutral"
                }
              >
                {reason}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-hairline pt-3">
        {mutual_friend_count > 0 ? (
          <button
            type="button"
            onClick={() => onOpenMutualFriends(user.id, displayName)}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-ink-2 hover:text-accent-strong"
          >
            <Icons.Users size={13} />
            <span className="tabular-nums">{mutual_friend_count} bạn chung</span>
          </button>
        ) : (
          <span className="text-xs text-ink-3">Gợi ý kết nối</span>
        )}

        <FriendshipButton
          targetUserId={user.id}
          targetName={displayName}
          status={relationship_status}
          onStatusChange={(newStatus) => onStatusChange(user.id, newStatus)}
          size="sm"
        />
      </div>
    </article>
  );
};
