import React from "react";
import { useNavigate } from "react-router-dom";
import { Icons, UICard } from "@/components/lg";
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
    <UICard
      as="article"
      className="relative flex flex-col justify-between gap-4 transition-shadow duration-fast hover:shadow-elev-2"
    >
      <button
        type="button"
        onClick={() => onDismiss(user.id)}
        aria-label={`Ẩn gợi ý ${displayName}`}
        title="Ẩn gợi ý này"
        className="lg-toolbar__btn lg-hit absolute top-3 right-3 text-ink-2"
      >
        <Icons.X size={16} />
      </button>

      <div className="min-w-0 space-y-3">
        <div className="flex min-w-0 items-start gap-3 pr-8">
          <Avatar
            src={user.avatar_url ?? undefined}
            name={displayName}
            size="lg"
            onClick={handleNavigateProfile}
          />
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleNavigateProfile}
                className="max-w-full truncate text-left text-ui-title-3 text-ink hover:text-accent-strong"
              >
                {displayName}
              </button>
              {match_percent > 0 && (
                <Badge variant="neutral" className="tabular-nums">
                  {match_percent}% phù hợp
                </Badge>
              )}
            </div>
            <p className="truncate text-ui-caption text-ink-2">@{user.username}</p>

            {(user.major || user.school) && (
              <p className="flex min-w-0 items-center gap-1.5 pt-0.5 text-ui-caption text-ink-2">
                <Icons.AcademicCap size={14} className="shrink-0 text-ink-2" />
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
            className="inline-flex items-center gap-1.5 text-ui-caption text-ink-2 hover:text-accent-strong"
          >
            <Icons.Users size={14} />
            <span className="tabular-nums">{mutual_friend_count} bạn chung</span>
          </button>
        ) : (
          <span className="text-ui-caption text-ink-2">Gợi ý kết nối</span>
        )}

        <FriendshipButton
          targetUserId={user.id}
          targetName={displayName}
          status={relationship_status}
          onStatusChange={(newStatus) => onStatusChange(user.id, newStatus)}
          size="sm"
        />
      </div>
    </UICard>
  );
};
