import React from "react";
import { Edit3, Link as LinkIcon, Users } from "lucide-react";
import { Avatar } from "@shared/components/ui/Avatar";
import { FriendshipButton, FriendshipStatus, type FriendshipStatusType } from "@features/friend";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import type { UserProfile } from "../types";

interface ProfileHeaderProps {
    profile: UserProfile;
    isOwnProfile: boolean;
    onEditClick: () => void;
    onRelationshipChange: (newStatus: FriendshipStatusType) => void;
    onOpenMutualFriends: () => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
    profile,
    isOwnProfile,
    onEditClick,
    onRelationshipChange,
    onOpenMutualFriends,
}) => {
    const showToast = useToastStore((state) => state.showToast);

    const handleShare = async () => {
        const shareUrl = `${window.location.origin}/profile/${profile.id}`;
        try {
            await navigator.clipboard.writeText(shareUrl);
            showToast("Đã sao chép liên kết hồ sơ!", ToastType.SUCCESS);
        } catch {
            showToast("Không thể sao chép liên kết.", ToastType.ERROR);
        }
    };

    return (
        <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--rule)] overflow-hidden mb-6 shadow-[var(--shadow-sm)]">
            <div className="h-44 bg-gradient-to-r from-[var(--primary)] via-[var(--sky)] to-[var(--violet)] relative" />

            <div className="px-6 pb-6 relative">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
                    {/* Avatar & Name */}
                    <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 -mt-14 relative z-10 w-full lg:w-auto">
                        <div className="rounded-full border-4 border-[var(--bg-surface)] shadow-[var(--shadow-md)] bg-[var(--bg-surface)] shrink-0">
                            <Avatar
                                src={profile.avatarUrl || undefined}
                                name={profile.name}
                                size="2xl"
                                className="w-28 h-28 text-3xl"
                            />
                        </div>
                        <div className="text-center sm:text-left pb-1 min-w-0">
                            <h1 className="text-2xl font-bold text-[var(--ink-1)] truncate">
                                {profile.name}
                            </h1>
                            <p className="text-[var(--ink-2)] text-sm truncate">{profile.title}</p>
                            {!isOwnProfile && profile.stats.mutualFriends > 0 && (
                                <button
                                    type="button"
                                    onClick={onOpenMutualFriends}
                                    className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)] hover:underline"
                                >
                                    <Users size={13} />
                                    <span>{profile.stats.mutualFriends} bạn chung</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Stats & Action Buttons */}
                    <div className="flex flex-col sm:flex-row items-center gap-5 w-full lg:w-auto justify-between lg:justify-end">
                        <div className="flex gap-5 sm:gap-6 text-center">
                            <div>
                                <p className="font-serif text-xl font-bold text-[var(--ink-1)]">
                                    {profile.stats.friends}
                                </p>
                                <p className="text-[10px] font-semibold text-[var(--ink-3)] uppercase tracking-wider">
                                    Bạn bè
                                </p>
                            </div>
                            <div>
                                <p className="font-serif text-xl font-bold text-[var(--ink-1)]">
                                    {profile.stats.followers}
                                </p>
                                <p className="text-[10px] font-semibold text-[var(--ink-3)] uppercase tracking-wider">
                                    Người theo dõi
                                </p>
                            </div>
                            <div>
                                <p className="font-serif text-xl font-bold text-[var(--ink-1)]">
                                    {profile.stats.documents}
                                </p>
                                <p className="text-[10px] font-semibold text-[var(--ink-3)] uppercase tracking-wider">
                                    Tài liệu
                                </p>
                            </div>
                            <div>
                                <p className="font-serif text-xl font-bold text-[var(--primary)]">
                                    {profile.stats.downloads}
                                </p>
                                <p className="text-[10px] font-semibold text-[var(--ink-3)] uppercase tracking-wider">
                                    Lượt tải
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-center">
                            {isOwnProfile ? (
                                <button
                                    type="button"
                                    onClick={onEditClick}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs sm:text-sm font-semibold rounded-[var(--r-md)] transition-colors"
                                >
                                    <Edit3 size={15} />
                                    <span>Chỉnh sửa</span>
                                </button>
                            ) : (
                                profile.relationshipStatus !== FriendshipStatus.SELF && (
                                    <FriendshipButton
                                        targetUserId={profile.id}
                                        status={profile.relationshipStatus}
                                        onStatusChange={onRelationshipChange}
                                    />
                                )
                            )}

                            <button
                                type="button"
                                onClick={handleShare}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--bg-surface-2)] hover:bg-[var(--bg-surface-3)] text-[var(--ink-1)] border border-[var(--rule)] text-xs sm:text-sm font-semibold rounded-[var(--r-md)] transition-colors"
                            >
                                <LinkIcon size={15} />
                                <span>Chia sẻ</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
