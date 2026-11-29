import { useState } from "react";
import { RefreshCw, Search, Sparkles, UserCheck, UserPlus, Users } from "lucide-react";
import { useFriendAction } from "../hooks/useFriendAction";
import { useFriendSuggestions } from "../hooks/useFriendSuggestions";
import { useFriendsDashboard, type FriendTabType } from "../hooks/useFriendsDashboard";
import { FriendSuggestionCard } from "../components/FriendSuggestionCard";
import { UserRelationCard } from "../components/UserRelationCard";
import { MutualFriendsModal } from "../components/MutualFriendsModal";
import { FriendshipStatus, type FriendshipStatusType } from "../types";

export const FriendPage = () => {
    const {
        activeTab,
        setActiveTab,
        searchQuery,
        handleSearchInputChange,
        summary,
        friends,
        followers,
        followings,
        searchResults,
        isTabLoading,
        syncAfterRelationChange,
        removeFollowerFromList,
    } = useFriendsDashboard();

    const {
        suggestions,
        isLoading: isSuggestionsLoading,
        refreshSuggestions,
        updateSuggestionStatus,
        dismissSuggestion,
    } = useFriendSuggestions(undefined, 24);

    const { loadingIds, removeFollowerUser } = useFriendAction();

    const [mutualModal, setMutualModal] = useState<{
        isOpen: boolean;
        userId: number | null;
        name: string;
    }>({
        isOpen: false,
        userId: null,
        name: "",
    });

    const handleOpenMutual = (userId: number, displayName: string) => {
        setMutualModal({ isOpen: true, userId, name: displayName });
    };

    const handleStatusChange = (userId: number, newStatus: FriendshipStatusType) => {
        syncAfterRelationChange(userId, newStatus);
        updateSuggestionStatus(userId, newStatus);
    };

    const handleRemoveFollower = async (followerUserId: number) => {
        const ok = await removeFollowerUser(followerUserId);
        if (ok) {
            removeFollowerFromList(followerUserId);
        }
    };

    const tabs: Array<{ id: FriendTabType; label: string; count?: number }> = [
        { id: "suggestions", label: "Gợi ý kết bạn", count: suggestions.length },
        { id: "friends", label: "Bạn bè", count: summary.friend_count },
        { id: "followers", label: "Người theo dõi", count: summary.follower_count },
        { id: "followings", label: "Đang theo dõi", count: summary.following_count },
        { id: "search", label: "Tìm kiếm mọi người" },
    ];

    return (
        <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">
            {/* Header + Summary Stats (Editorial style, no colored border-left) */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-[var(--ink-1)] tracking-tight">
                        Kết nối & Bạn bè
                    </h1>
                    <p className="text-sm text-[var(--ink-2)] mt-1">
                        Khám phá bạn học cùng lớp, bạn chung và những người có cùng sở thích học tập.
                    </p>
                </div>

                <div className="grid grid-cols-3 gap-3 sm:gap-4">
                    <button
                        type="button"
                        onClick={() => setActiveTab("friends")}
                        className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] px-4 py-3 text-left hover:shadow-[var(--shadow-sm)] transition-all"
                    >
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">
                            Bạn bè
                        </div>
                        <div className="font-serif text-2xl font-bold text-[var(--ink-1)] mt-0.5">
                            {summary.friend_count}
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab("followers")}
                        className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] px-4 py-3 text-left hover:shadow-[var(--shadow-sm)] transition-all"
                    >
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">
                            Theo dõi bạn
                        </div>
                        <div className="font-serif text-2xl font-bold text-[var(--primary)] mt-0.5">
                            {summary.follower_count}
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab("followings")}
                        className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] px-4 py-3 text-left hover:shadow-[var(--shadow-sm)] transition-all"
                    >
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">
                            Đang theo dõi
                        </div>
                        <div className="font-serif text-2xl font-bold text-[var(--ink-1)] mt-0.5">
                            {summary.following_count}
                        </div>
                    </button>
                </div>
            </div>

            {/* Search bar & Tabs */}
            <div className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] p-4 space-y-4 shadow-[var(--shadow-xs)]">
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                    <div className="relative flex-1 max-w-xl">
                        <Search
                            size={16}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-3)]"
                        />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => handleSearchInputChange(e.target.value)}
                            placeholder="Tìm kiếm bạn học theo tên, @username, trường hoặc ngành..."
                            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-lg)] text-[var(--ink-1)] placeholder:text-[var(--ink-3)] focus:outline-none focus:border-[var(--primary)] transition-colors"
                        />
                    </div>

                    {activeTab === "suggestions" && (
                        <button
                            type="button"
                            onClick={refreshSuggestions}
                            disabled={isSuggestionsLoading}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[var(--bg-surface-2)] hover:bg-[var(--bg-surface-3)] text-[var(--ink-1)] rounded-[var(--r-lg)] border border-[var(--rule)] transition-colors disabled:opacity-60"
                        >
                            <RefreshCw size={14} className={isSuggestionsLoading ? "animate-spin" : ""} />
                            <span>Làm mới gợi ý</span>
                        </button>
                    )}
                </div>

                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                    {tabs.map((tab) => {
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[var(--r-lg)] text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                                    isActive
                                        ? "bg-[var(--primary-fill)] text-[var(--primary-text)] border border-[var(--primary-border)]"
                                        : "text-[var(--ink-2)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)] border border-transparent"
                                }`}
                            >
                                <span>{tab.label}</span>
                                {typeof tab.count === "number" && (
                                    <span
                                        className={`px-1.5 py-0.5 text-[10px] rounded-full ${
                                            isActive
                                                ? "bg-[var(--primary)] text-white"
                                                : "bg-[var(--bg-surface-2)] text-[var(--ink-3)]"
                                        }`}
                                    >
                                        {tab.count}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Content Area */}
            {activeTab === "suggestions" && (
                <section>
                    {isSuggestionsLoading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {Array.from({ length: 6 }).map((_, idx) => (
                                <div
                                    key={idx}
                                    className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] p-5 space-y-4"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-full bg-[var(--bg-surface-3)] animate-pulse" />
                                        <div className="flex-1 space-y-2">
                                            <div className="h-4 w-2/3 rounded bg-[var(--bg-surface-3)] animate-pulse" />
                                            <div className="h-3 w-1/3 rounded bg-[var(--bg-surface-2)] animate-pulse" />
                                        </div>
                                    </div>
                                    <div className="h-6 w-3/4 rounded bg-[var(--bg-surface-2)] animate-pulse" />
                                </div>
                            ))}
                        </div>
                    ) : suggestions.length === 0 ? (
                        <div className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] py-14 px-6 text-center space-y-3">
                            <div className="w-12 h-12 mx-auto rounded-full bg-[var(--primary-fill)] text-[var(--primary)] flex items-center justify-center">
                                <Sparkles size={22} />
                            </div>
                            <h3 className="text-base font-bold text-[var(--ink-1)]">
                                Chưa có gợi ý mới lúc này
                            </h3>
                            <p className="text-sm text-[var(--ink-2)] max-w-md mx-auto">
                                Hãy cập nhật Trường, Ngành và Sở thích trong Hồ sơ cá nhân hoặc dùng thanh tìm kiếm để kết nối với bạn bè.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {suggestions.map((item) => (
                                <FriendSuggestionCard
                                    key={item.user.id}
                                    suggestion={item}
                                    onStatusChange={handleStatusChange}
                                    onDismiss={dismissSuggestion}
                                    onOpenMutualFriends={handleOpenMutual}
                                />
                            ))}
                        </div>
                    )}
                </section>
            )}

            {activeTab === "friends" && (
                <section>
                    {isTabLoading ? (
                        <LoadingGrid />
                    ) : friends.length === 0 ? (
                        <EmptyPanel
                            icon={<Users size={22} />}
                            title="Bạn chưa có bạn bè nào"
                            description="Khi hai người cùng theo dõi lẫn nhau, hệ thống sẽ tự động xác lập quan hệ bạn bè."
                        />
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {friends.map((item) => (
                                <UserRelationCard
                                    key={item.id}
                                    user={item.friend}
                                    status={item.relationship_status ?? FriendshipStatus.FRIEND}
                                    mutualCount={item.mutual_friend_count ?? 0}
                                    onStatusChange={handleStatusChange}
                                    onOpenMutualFriends={handleOpenMutual}
                                />
                            ))}
                        </div>
                    )}
                </section>
            )}

            {activeTab === "followers" && (
                <section>
                    {isTabLoading ? (
                        <LoadingGrid />
                    ) : followers.length === 0 ? (
                        <EmptyPanel
                            icon={<UserPlus size={22} />}
                            title="Chưa có người theo dõi"
                            description="Những người theo dõi bạn sẽ xuất hiện tại đây để bạn có thể theo dõi lại."
                        />
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {followers.map((item) => (
                                <UserRelationCard
                                    key={item.id}
                                    user={item.requester}
                                    status={item.relationship_status ?? FriendshipStatus.FOLLOWER}
                                    mutualCount={item.mutual_friend_count ?? 0}
                                    onStatusChange={handleStatusChange}
                                    onOpenMutualFriends={handleOpenMutual}
                                    onRemoveFollower={handleRemoveFollower}
                                    isRemovingFollower={!!loadingIds[item.requester.id]}
                                />
                            ))}
                        </div>
                    )}
                </section>
            )}

            {activeTab === "followings" && (
                <section>
                    {isTabLoading ? (
                        <LoadingGrid />
                    ) : followings.length === 0 ? (
                        <EmptyPanel
                            icon={<UserCheck size={22} />}
                            title="Bạn chưa theo dõi ai"
                            description="Khám phá tab Gợi ý kết bạn hoặc tìm kiếm để bắt đầu theo dõi bạn học."
                        />
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {followings.map((item) => (
                                <UserRelationCard
                                    key={item.id}
                                    user={item.target_user}
                                    status={item.relationship_status ?? FriendshipStatus.FOLLOWING}
                                    mutualCount={item.mutual_friend_count ?? 0}
                                    onStatusChange={handleStatusChange}
                                    onOpenMutualFriends={handleOpenMutual}
                                />
                            ))}
                        </div>
                    )}
                </section>
            )}

            {activeTab === "search" && (
                <section>
                    {!searchQuery.trim() ? (
                        <EmptyPanel
                            icon={<Search size={22} />}
                            title="Nhập từ khóa để tìm kiếm mọi người"
                            description="Tìm theo họ tên, @username, trường học hoặc chuyên ngành đào tạo."
                        />
                    ) : isTabLoading ? (
                        <LoadingGrid />
                    ) : searchResults.length === 0 ? (
                        <EmptyPanel
                            icon={<Search size={22} />}
                            title="Không tìm thấy người dùng phù hợp"
                            description={`Không có kết quả nào khớp với "${searchQuery.trim()}".`}
                        />
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {searchResults.map((item) => (
                                <UserRelationCard
                                    key={item.user.id}
                                    user={item.user}
                                    status={item.relationship_status}
                                    mutualCount={item.mutual_friend_count}
                                    onStatusChange={handleStatusChange}
                                    onOpenMutualFriends={handleOpenMutual}
                                />
                            ))}
                        </div>
                    )}
                </section>
            )}

            <MutualFriendsModal
                isOpen={mutualModal.isOpen}
                onClose={() => setMutualModal({ isOpen: false, userId: null, name: "" })}
                targetUserId={mutualModal.userId}
                targetUserName={mutualModal.name}
            />
        </div>
    );
};

const LoadingGrid = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
            <div
                key={idx}
                className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] p-4 flex items-center gap-3.5"
            >
                <div className="w-12 h-12 rounded-full bg-[var(--bg-surface-3)] animate-pulse" />
                <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/2 rounded bg-[var(--bg-surface-3)] animate-pulse" />
                    <div className="h-3 w-1/3 rounded bg-[var(--bg-surface-2)] animate-pulse" />
                </div>
            </div>
        ))}
    </div>
);

const EmptyPanel = ({
    icon,
    title,
    description,
}: {
    icon: React.ReactNode;
    title: string;
    description: string;
}) => (
    <div className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] py-14 px-6 text-center space-y-3">
        <div className="w-12 h-12 mx-auto rounded-full bg-[var(--bg-surface-2)] text-[var(--ink-2)] flex items-center justify-center">
            {icon}
        </div>
        <h3 className="text-base font-bold text-[var(--ink-1)]">{title}</h3>
        <p className="text-sm text-[var(--ink-2)] max-w-md mx-auto">{description}</p>
    </div>
);
