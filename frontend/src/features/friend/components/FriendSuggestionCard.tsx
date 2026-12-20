import React from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, Users, X } from "lucide-react";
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
    <article className="hover-lift bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] p-5 flex flex-col justify-between gap-4 relative">
      <button
        type="button"
        onClick={() => onDismiss(user.id)}
        aria-label={`Ẩn gợi ý ${displayName}`}
        title="Ẩn gợi ý này"
        className="absolute top-3 right-3 p-1.5 text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] rounded-full transition-[background-color,color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
      >
        <X size={15} aria-hidden="true" />
      </button>

      <div className="space-y-3.5 min-w-0">
        <div className="flex items-start gap-3 pr-7 min-w-0">
          <Avatar
            src={user.avatar_url ?? undefined}
            name={displayName}
            size="lg"
            onClick={handleNavigateProfile}
          />
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex items-center gap-2 min-w-0 flex-wrap">
              <button
                type="button"
                onClick={handleNavigateProfile}
                className="text-left font-semibold text-[15px] text-[var(--ink-1)] hover:text-[var(--primary)] transition-[color] duration-140 truncate max-w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-[var(--r-xs)]"
              >
                {displayName}
              </button>
              {match_percent > 0 && (
                <Badge variant="honor" className="tabular-nums">
                  {match_percent}% phù hợp
                </Badge>
              )}
            </div>
            <p className="text-xs text-[var(--ink-3)] truncate">@{user.username}</p>

            {(user.major || user.school) && (
              <p className="pt-0.5 flex items-center gap-1.5 text-xs text-[var(--ink-2)] min-w-0">
                <GraduationCap
                  size={13}
                  className="shrink-0 text-[var(--ink-3)]"
                  aria-hidden="true"
                />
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
                      ? "primary"
                      : "neutral"
                }
              >
                {reason}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-[var(--rule)] flex items-center justify-between gap-2">
        {mutual_friend_count > 0 ? (
          <button
            type="button"
            onClick={() => onOpenMutualFriends(user.id, displayName)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-2)] hover:text-[var(--primary)] transition-[color] duration-140 rounded-[var(--r-xs)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            <Users size={13} aria-hidden="true" />
            <span className="tabular-nums">{mutual_friend_count} bạn chung</span>
          </button>
        ) : (
          <span className="text-xs text-[var(--ink-3)]">Gợi ý kết nối</span>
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
