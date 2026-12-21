import React from "react";
import { useNavigate } from "react-router-dom";
import { Users, X } from "lucide-react";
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

  const openProfile = () => navigate(`/profile/${user.id}`);

  return (
    <article className="surface-card p-5 flex flex-col justify-between gap-4 relative transition-[border-color,box-shadow] duration-150 hover:border-[var(--rule-lg)] hover:shadow-[var(--shadow-xs)]">
      <button
        type="button"
        onClick={() => onDismiss(user.id)}
        aria-label={`Ẩn gợi ý ${displayName}`}
        className="absolute top-3.5 right-3.5 w-7 h-7 rounded-[7px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
      >
        <X size={14} strokeWidth={1.75} />
      </button>

      <div className="space-y-3.5">
        <div className="flex items-start gap-3 pr-7">
          <Avatar
            src={user.avatar_url ?? undefined}
            name={displayName}
            size="lg"
            onClick={openProfile}
          />
          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={openProfile}
              className="text-left text-[15px] font-semibold text-[var(--ink-1)] hover:text-[var(--accent-text)] transition-colors truncate block max-w-full"
            >
              {displayName}
            </button>
            <p className="text-[12.5px] text-[var(--ink-3)] truncate">
              @{user.username}
            </p>
            {user.major || user.school ? (
              <p className="text-[12.5px] text-[var(--ink-2)] mt-1 truncate">
                {[user.major, user.school].filter(Boolean).join(" · ")}
              </p>
            ) : null}
          </div>
        </div>

        {(reasons?.length > 0 || match_percent > 0) ? (
          <div className="flex flex-wrap gap-1.5">
            {match_percent > 0 ? (
              <Badge tone="accent" className="tabular-nums">
                {match_percent}% phù hợp
              </Badge>
            ) : null}
            {(reasons || []).slice(0, 2).map((reason, idx) => (
              <Badge
                key={idx}
                tone={idx === 0 && isFollower ? "warning" : "neutral"}
              >
                {reason}
              </Badge>
            ))}
          </div>
        ) : null}
      </div>

      <div className="pt-3.5 border-t border-[var(--rule)] flex items-center justify-between gap-2">
        {mutual_friend_count > 0 ? (
          <button
            type="button"
            onClick={() => onOpenMutualFriends(user.id, displayName)}
            className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--ink-2)] hover:text-[var(--accent-text)] transition-colors tabular-nums"
          >
            <Users size={13} strokeWidth={1.75} aria-hidden="true" />
            <span>{mutual_friend_count} bạn chung</span>
          </button>
        ) : (
          <span className="text-[12px] text-[var(--ink-3)]">Gợi ý kết nối</span>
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
