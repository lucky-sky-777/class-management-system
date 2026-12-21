import { useState } from "react";
import { RefreshCw, Search, UserCheck, UserPlus, Users } from "lucide-react";
import { useFriendAction } from "../hooks/useFriendAction";
import { useFriendSuggestions } from "../hooks/useFriendSuggestions";
import { useFriendsDashboard, type FriendTabType } from "../hooks/useFriendsDashboard";
import { FriendSuggestionCard } from "../components/FriendSuggestionCard";
import { UserRelationCard } from "../components/UserRelationCard";
import { MutualFriendsModal } from "../components/MutualFriendsModal";
import { FriendshipStatus, type FriendshipStatusType } from "../types";
import { SegmentedTabs, type TabOption } from "@shared/components/ui/Tabs";
import { Button } from "@shared/components/ui/Button";
import { EmptyState, LoadingPanel } from "@shared/components/ui/States";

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
  }>({ isOpen: false, userId: null, name: "" });

  const handleOpenMutual = (userId: number, displayName: string) => {
    setMutualModal({ isOpen: true, userId, name: displayName });
  };

  const handleStatusChange = (userId: number, newStatus: FriendshipStatusType) => {
    syncAfterRelationChange();
    updateSuggestionStatus(userId, newStatus);
  };

  const handleRemoveFollower = async (followerUserId: number) => {
    const ok = await removeFollowerUser(followerUserId);
    if (ok) removeFollowerFromList();
  };

  const tabs: TabOption<FriendTabType>[] = [
    { id: "suggestions", label: "Gợi ý", count: suggestions.length },
    { id: "friends", label: "Bạn bè", count: summary.friend_count },
    { id: "followers", label: "Người theo dõi", count: summary.follower_count },
    { id: "followings", label: "Đang theo dõi", count: summary.following_count },
    { id: "search", label: "Tìm kiếm" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-6">
      {/* Header + Clean Summary Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold text-[var(--ink-1)] tracking-[-0.02em]">
            Bạn bè & Kết nối
          </h1>
          <p className="text-[13px] text-[var(--ink-3)] mt-0.5">
            Kết nối với bạn học cùng lớp và những người cùng mối quan tâm.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {[
            { label: "Bạn bè", count: summary.friend_count, tab: "friends" as const },
            { label: "Theo dõi bạn", count: summary.follower_count, tab: "followers" as const },
            { label: "Đang theo dõi", count: summary.following_count, tab: "followings" as const },
          ].map((stat) => (
            <button
              key={stat.tab}
              type="button"
              onClick={() => setActiveTab(stat.tab)}
              className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-2xl px-4 py-2.5 text-left ui-card-hover min-w-[100px]"
            >
              <span className="text-[12px] text-[var(--ink-3)] block">{stat.label}</span>
              <span className="text-[20px] font-semibold text-[var(--ink-1)] tabular-nums">
                {new Intl.NumberFormat("vi-VN").format(stat.count)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-3)] pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              aria-label="Tìm bạn học"
              onChange={(e) => handleSearchInputChange(e.target.value)}
              placeholder="Tìm theo tên, @username, trường hoặc ngành…"
              className="w-full h-9 pl-9 pr-4 text-base sm:text-[13.5px] bg-[var(--bg-surface)] border border-[var(--rule-md)] rounded-full text-[var(--ink-1)] placeholder:text-[var(--ink-4)] outline-none focus:border-[var(--primary-text)] focus:shadow-[0_0_0_3px_var(--primary-fill)] transition-[border-color,box-shadow] duration-150"
            />
          </div>

          {activeTab === "suggestions" ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={refreshSuggestions}
              disabled={isSuggestionsLoading}
              className="self-end sm:self-auto"
            >
              <RefreshCw
                size={14}
                className={isSuggestionsLoading ? "animate-spin" : ""}
                aria-hidden="true"
              />
              <span>Làm mới</span>
            </Button>
          ) : null}
        </div>

        <SegmentedTabs
          options={tabs}
          value={activeTab}
          onChange={setActiveTab}
          ariaLabel="Danh mục bạn bè"
        />
      </div>

      {/* Tab Content */}
      {activeTab === "suggestions" ? (
        isSuggestionsLoading ? (
          <LoadingPanel label="Đang tìm gợi ý…" />
        ) : suggestions.length === 0 ? (
          <EmptyState
            icon={<Users size={20} />}
            title="Chưa có gợi ý mới"
            description="Cập nhật trường, ngành và sở thích trong Hồ sơ để nhận gợi ý chính xác hơn."
          />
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
        )
      ) : null}

      {activeTab === "friends" ? (
        isTabLoading ? (
          <LoadingPanel />
        ) : friends.length === 0 ? (
          <EmptyState
            icon={<Users size={20} />}
            title="Chưa có bạn bè"
            description="Khi hai người theo dõi lẫn nhau, hệ thống tự động kết bạn."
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
        )
      ) : null}

      {activeTab === "followers" ? (
        isTabLoading ? (
          <LoadingPanel />
        ) : followers.length === 0 ? (
          <EmptyState
            icon={<UserPlus size={20} />}
            title="Chưa có người theo dõi"
            description="Người theo dõi bạn sẽ xuất hiện ở đây."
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
                isRemovingFollower={Boolean(loadingIds[item.requester.id])}
              />
            ))}
          </div>
        )
      ) : null}

      {activeTab === "followings" ? (
        isTabLoading ? (
          <LoadingPanel />
        ) : followings.length === 0 ? (
          <EmptyState
            icon={<UserCheck size={20} />}
            title="Bạn chưa theo dõi ai"
            description="Chuyển sang mục Gợi ý hoặc Tìm kiếm để bắt đầu kết nối."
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
        )
      ) : null}

      {activeTab === "search" ? (
        !searchQuery.trim() ? (
          <EmptyState
            icon={<Search size={20} />}
            title="Nhập từ khóa tìm kiếm"
            description="Tìm theo tên, @username, trường học hoặc chuyên ngành."
          />
        ) : isTabLoading ? (
          <LoadingPanel label="Đang tìm kiếm…" />
        ) : searchResults.length === 0 ? (
          <EmptyState
            icon={<Search size={20} />}
            title="Không tìm thấy người dùng"
            description={`Không có kết quả nào khớp với “${searchQuery.trim()}”.`}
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
        )
      ) : null}

      <MutualFriendsModal
        isOpen={mutualModal.isOpen}
        onClose={() => setMutualModal({ isOpen: false, userId: null, name: "" })}
        targetUserId={mutualModal.userId}
        targetUserName={mutualModal.name}
      />
    </div>
  );
};
