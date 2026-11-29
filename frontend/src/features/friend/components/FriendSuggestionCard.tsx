import React from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, Users, X } from "lucide-react";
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
    const { user, relationship_status, match_percent, mutual_friend_count, reasons } = suggestion;
    const displayName = user.display_name || user.username;
    const isFollower = relationship_status === FriendshipStatus.FOLLOWER;

    const handleNavigateProfile = () => {
        navigate(`/profile/${user.id}`);
    };

    return (
        <div className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] p-5 shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] transition-all flex flex-col justify-between gap-4 relative">
            <button
                type="button"
                onClick={() => onDismiss(user.id)}
                title="Ẩn gợi ý này"
                className="absolute top-3 right-3 p-1.5 text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] rounded-full transition-colors"
            >
                <X size={15} />
            </button>

            <div className="space-y-3.5">
                <div className="flex items-start gap-3.5 pr-6">
                    <Avatar
                        src={user.avatar_url ?? undefined}
                        name={displayName}
                        size="lg"
                        onClick={handleNavigateProfile}
                        className="ring-1 ring-[var(--rule-md)]"
                    />
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                            <button
                                type="button"
                                onClick={handleNavigateProfile}
                                className="text-left font-bold text-[15px] text-[var(--ink-1)] hover:text-[var(--primary)] transition-colors truncate"
                            >
                                {displayName}
                            </button>
                            {match_percent > 0 && (
                                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[var(--violet-fill)] text-[var(--violet-text)] border border-[var(--violet-border)]">
                                    {match_percent}% phù hợp
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-[var(--ink-3)] truncate">@{user.username}</p>

                        {(user.major || user.school) && (
                            <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--ink-2)] truncate">
                                <GraduationCap size={13} className="shrink-0 text-[var(--ink-3)]" />
                                <span className="truncate">
                                    {[user.major, user.school].filter(Boolean).join(" · ")}
                                </span>
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {reasons.slice(0, 3).map((reason, idx) => (
                        <span
                            key={idx}
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                                idx === 0 && isFollower
                                    ? "bg-[var(--amber-fill)] text-[var(--amber-text)] border-[var(--amber-border)]"
                                    : idx === 0
                                        ? "bg-[var(--primary-fill)] text-[var(--primary-text)] border-[var(--primary-border)]"
                                        : "bg-[var(--bg-surface-2)] text-[var(--ink-2)] border-[var(--rule)]"
                            }`}
                        >
                            {reason}
                        </span>
                    ))}
                </div>
            </div>

            <div className="pt-3 border-t border-[var(--rule)] flex items-center justify-between gap-2">
                {mutual_friend_count > 0 ? (
                    <button
                        type="button"
                        onClick={() => onOpenMutualFriends(user.id, displayName)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-2)] hover:text-[var(--primary)] transition-colors"
                    >
                        <Users size={13} />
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
        </div>
    );
};
