import React from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, Users, X } from "lucide-react";
import { Avatar } from "@shared/components/ui/Avatar";
import { Badge } from "@shared/components/ui/Badge";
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
  const {
    user,
    relationship_status,
    match_percent,
    mutual_friend_count,
    reasons,
  } = suggestion;
  const displayName = user.display_name || user.username;
  const isFollower = relationship_status === FriendshipStatus.FOLLOWER;

  const handleNavigateProfile = () => {
    navigate(`/profile/${user.id}`);
  };

  return (
    <article className="bg-[var(--bg-surface)] border border-[var(--rule)] hover:border-[var(--rule-md)] rounded-2xl p-5 flex flex-col justify-between gap-4 relative transition-colors">
      <button
        type="button"
        onClick={() => onDismiss(user.id)}
        aria-label={`Ẩn gợi ý ${displayName}`}
        className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] rounded-full transition-colors"
      >
        <X size={14} aria-hidden="true" />
      </button>

      <div className="space-y-3">
        <div className="flex items-start gap-3 pr-7">
          <Avatar
            src={user.avatar_url ?? undefined}
            name={displayName}
            size="lg"
            onClick={handleNavigateProfile}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleNavigateProfile}
                className="text-left font-semibold text-[15px] text-[var(--ink-1)] hover:text-[var(--primary-text)] transition-colors truncate max-w-full"
              >
                {displayName}
              </button>
              {match_percent > 0 ? (
                <Badge tone="accent" className="tabular-nums">
                  {match_percent}% phù hợp
                </Badge>
              ) : null}
            </div>
            <p className="text-xs text-[var(--ink-3)] truncate">
              @{user.username}
            </p>

            {user.major || user.school ? (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--ink-2)] truncate">
                <GraduationCap
                  size={13}
                  className="shrink-0 text-[var(--ink-3)]"
                  aria-hidden="true"
                />
                <span className="truncate">
                  {[user.major, user.school].filter(Boolean).join(" · ")}
                </span>
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {reasons.slice(0, 3).map((reason, idx) => (
            <Badge
              key={idx}
              tone={
                idx === 0 && isFollower
                  ? "warning"
                  : idx === 0
                    ? "accent"
                    : "neutral"
              }
            >
              {reason}
            </Badge>
          ))}
        </div>
      </div>

      <div className="pt-3 border-t border-[var(--rule)] flex items-center justify-between gap-2">
        {mutual_friend_count > 0 ? (
          <button
            type="button"
            onClick={() => onOpenMutualFriends(user.id, displayName)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-2)] hover:text-[var(--primary-text)] transition-colors tabular-nums"
          >
            <Users size={13} aria-hidden="true" />
            <span>{mutual_friend_count} bạn chung</span>
          </button>
        ) : (
          <span className="text-xs text-[var(--ink-3)]">Gợi ý kết nối</span>
        )}

        <FriendshipButton
          targetUserId={user.id}
          status={relationship_status}
          onStatusChange={(newStatus) => onStatusChange(user.id, newStatus)}
          size="sm"
        />
      </div>
    </article>
  );
};
