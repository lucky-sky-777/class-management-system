import React from "react";
import { useNavigate } from "react-router-dom";
import { Badge, Button, Icons, UICard } from "@/components/lg";
import { Avatar } from "@shared/components/ui/Avatar";
import { FriendshipButton } from "./FriendshipButton";
import { FriendshipStatus, type FriendSuggestionDto, type FriendshipStatusType } from "../types";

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
    <UICard className="relative flex flex-col justify-between gap-4">
      <div className="absolute right-3 top-3">
        <Button
          type="button"
          variant="ghost"
          size="icon-ui"
          onClick={() => onDismiss(user.id)}
          aria-label="Ẩn gợi ý này"
        >
          <Icons.X size={16} />
        </Button>
      </div>

      <div className="flex flex-col gap-3 pr-8">
        <div className="flex items-start gap-3">
          <Avatar
            src={user.avatar_url ?? undefined}
            name={displayName}
            size="lg"
            onClick={handleNavigateProfile}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleNavigateProfile}
                className="truncate text-left text-ui-headline text-ink transition-colors hover:text-accent-strong"
              >
                {displayName}
              </button>
              {match_percent > 0 && (
                <Badge tone="info" dot={false}>
                  {match_percent}% phù hợp
                </Badge>
              )}
            </div>
            <p className="truncate text-ui-subhead text-ink-2">@{user.username}</p>

            {(user.major || user.school) && (
              <p className="mt-1 flex items-center gap-1.5 truncate text-ui-caption text-ink-2">
                <Icons.AcademicCap size={14} className="shrink-0" />
                <span className="truncate">
                  {[user.major, user.school].filter(Boolean).join(" · ")}
                </span>
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {reasons.slice(0, 3).map((reason, idx) => (
            <Badge
              key={idx}
              tone={idx === 0 && isFollower ? "warning" : "neutral"}
              dot={false}
            >
              {reason}
            </Badge>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-hairline pt-3">
        {mutual_friend_count > 0 ? (
          <button
            type="button"
            onClick={() => onOpenMutualFriends(user.id, displayName)}
            className="inline-flex items-center gap-1 text-ui-subhead text-ink-2 transition-colors hover:text-accent-strong"
          >
            <Icons.Users size={14} />
            <span>{mutual_friend_count} bạn chung</span>
          </button>
        ) : (
          <span className="text-ui-subhead text-ink-2">Gợi ý kết nối</span>
        )}

        <FriendshipButton
          targetUserId={user.id}
          status={relationship_status}
          onStatusChange={(newStatus) => onStatusChange(user.id, newStatus)}
          size="sm"
        />
      </div>
    </UICard>
  );
};
