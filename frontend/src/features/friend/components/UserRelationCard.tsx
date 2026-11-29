import React from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, Trash2, Users } from "lucide-react";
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
        <div className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] p-4 shadow-[var(--shadow-xs)] hover:shadow-[var(--shadow-sm)] transition-all flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
                <Avatar
                    src={user.avatar_url ?? undefined}
                    name={displayName}
                    size="lg"
                    onClick={handleOpenProfile}
                    className="ring-1 ring-[var(--rule-md)]"
                />

                <div className="min-w-0 flex-1">
                    <button
                        type="button"
                        onClick={handleOpenProfile}
                        className="text-left font-bold text-[15px] text-[var(--ink-1)] hover:text-[var(--primary)] transition-colors truncate block max-w-full"
                    >
                        {displayName}
                    </button>
                    <p className="text-xs text-[var(--ink-3)] truncate">@{user.username}</p>

                    {(user.major || user.school) && (
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--ink-2)] truncate">
                            <GraduationCap size={12} className="shrink-0 text-[var(--ink-3)]" />
                            <span className="truncate">
                                {[user.major, user.school].filter(Boolean).join(" · ")}
                            </span>
                        </p>
                    )}

                    <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                        {mutualCount > 0 && onOpenMutualFriends && (
                            <button
                                type="button"
                                onClick={() => onOpenMutualFriends(user.id, displayName)}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--ink-2)] hover:text-[var(--primary)] transition-colors"
                            >
                                <Users size={12} />
                                <span>{mutualCount} bạn chung</span>
                            </button>
                        )}
                        {subLabel && (
                            <span className="text-[11px] text-[var(--ink-3)]">{subLabel}</span>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
                <FriendshipButton
                    targetUserId={user.id}
                    status={status}
                    onStatusChange={(nextStatus) => onStatusChange(user.id, nextStatus)}
                    size="sm"
                />
                {onRemoveFollower && (
                    <button
                        type="button"
                        onClick={() => onRemoveFollower(user.id)}
                        disabled={isRemovingFollower}
                        title="Gỡ người theo dõi này"
                        className="p-2 text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] rounded-[var(--r-md)] transition-colors disabled:opacity-50"
                    >
                        <Trash2 size={15} />
                    </button>
                )}
            </div>
        </div>
    );
};
