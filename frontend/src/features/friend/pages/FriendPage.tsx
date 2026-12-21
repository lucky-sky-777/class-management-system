import { useState } from "react";
import { RefreshCw, Search, UserCheck, UserPlus, Users } from "lucide-react";
import { useFriendAction } from "../hooks/useFriendAction";
import { useFriendSuggestions } from "../hooks/useFriendSuggestions";
import {
  useFriendsDashboard,
  type FriendTabType,
} from "../hooks/useFriendsDashboard";
import { FriendSuggestionCard } from "../components/FriendSuggestionCard";
import { UserRelationCard } from "../components/UserRelationCard";
import { MutualFriendsModal } from "../components/MutualFriendsModal";
import { FriendshipStatus, type FriendshipStatusType } from "../types";
import { EmptyState } from "@shared/components/ui/EmptyState";
import { Skeleton } from "@shared/components/ui/Skeleton";
import { formatNumber } from "@shared/utils/format";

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

  const handleStatusChange = (
    userId: number,
    newStatus: FriendshipStatusType,
  ) => {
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
    { id: "suggestions", label: "Gợi ý", count: suggestions.length },
    { id: "friends", label: "Bạn bè", count: summary.friend_count },
    { id: "followers", label: "Theo dõi bạn", count: summary.follower_count },
    { id: "followings", label: "Đang theo dõi", count: summary.following_count },
    { id: "search", label: "Tìm người" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-fade-in">
      {/* Header + compact stats */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold text-[var(--ink-1)] tracking-[-0.025em]">
            Bạn bè &amp; kết nối
          </h1>
          <p className="text-[13.5px] text-[var(--ink-2)] mt-1">
            Tìm bạn học cùng nhóm, bạn chung và những người cùng lĩnh vực.
          </p>
        </div>

        <div className="flex items-center gap-6 text-[13px]">
          <button
            type="button"
            onClick={() => setActiveTab("friends")}
            className="text-left group"
          >
            <div className="text-[18px] font-semibold text-[var(--ink-1)] group-hover:text-[var(--accent-text)] tabular-nums leading-tight transition-colors">
              {formatNumber(summary.friend_count)}
            </div>
            <div className="text-[12px] text-[var(--ink-3)]">Bạn bè</div>
          </button>
          <span className="h-7 w-px bg-[var(--rule)]" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setActiveTab("followers")}
            className="text-left group"
          >
            <div className="text-[18px] font-semibold text-[var(--ink-1)] group-hover:text-[var(--accent-text)] tabular-nums leading-tight transition-colors">
              {formatNumber(summary.follower_count)}
            </div>
            <div className="text-[12px] text-[var(--ink-3)]">Theo dõi bạn</div>
          </button>
          <span className="h-7 w-px bg-[var(--rule)]" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setActiveTab("followings")}
            className="text-left group"
          >
            <div className="text-[18px] font-semibold text-[var(--ink-1)] group-hover:text-[var(--accent-text)] tabular-nums leading-tight transition-colors">
              {formatNumber(summary.following_count)}
            </div>
            <div className="text-[12px] text-[var(--ink-3)]">Đang theo dõi</div>
          </button>
        </div>
      </div>

      {/* Search + underline tabs */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              size={16}
              strokeWidth={1.75}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-3)] pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              name="people-search"
              aria-label="Tìm kiếm bạn học"
              autoComplete="off"
              value={searchQuery}
              onChange={(e) => handleSearchInputChange(e.target.value)}
              placeholder="Tìm theo tên, @username, trường hoặc ngành…"
              className="input-ui pl-10"
            />
          </div>

          {activeTab === "suggestions" ? (
            <button
              type="button"
              onClick={refreshSuggestions}
              disabled={isSuggestionsLoading}
              className="btn-ui btn-ui-secondary btn-ui-sm self-start sm:self-auto"
            >
              <RefreshCw
                size={14}
                strokeWidth={1.75}
                className={isSuggestionsLoading ? "animate-spin" : ""}
                aria-hidden="true"
              />
              <span>Làm mới</span>
            </button>
          ) : null}
        </div>

        <div
          role="tablist"
          aria-label="Danh mục kết nối"
          className="flex items-center gap-5 border-b border-[var(--rule)] overflow-x-auto no-scrollbar"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-2.5 text-[13.5px] font-medium whitespace-nowrap inline-flex items-center gap-1.5 transition-colors ${
                  isActive
                    ? "text-[var(--ink-1)]"
                    : "text-[var(--ink-3)] hover:text-[var(--ink-1)]"
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.count === "number" ? (
                  <span className="text-[11.5px] text-[var(--ink-3)] tabular-nums">
                    {tab.count}
                  </span>
                ) : null}
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-[var(--accent)]"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab content */}
      {activeTab === "suggestions" ? (
        <section>
          {isSuggestionsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="surface-card p-5 space-y-4">
                  <div className="flex items-center gap-3">
                    <Skeleton className="w-12 h-12 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                  </div>
                  <Skeleton className="h-5 w-1/2" />
                </div>
              ))}
            </div>
          ) : suggestions.length === 0 ? (
            <EmptyState
              icon={<Users size={20} strokeWidth={1.75} />}
              title="Chưa có gợi ý mới"
              description="Cập nhật trường, ngành học và chủ đề quan tâm trong hồ sơ để nhận gợi ý chính xác hơn."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
      ) : null}

      {activeTab === "friends" ? (
        <section>
          {isTabLoading ? (
            <LoadingList />
          ) : friends.length === 0 ? (
            <EmptyState
              icon={<Users size={20} strokeWidth={1.75} />}
              title="Chưa có bạn bè nào"
              description="Khi hai người cùng theo dõi lẫn nhau, hệ thống sẽ tự động kết bạn."
            />
          ) : (
            <div className="surface-card divide-y divide-[var(--rule)] overflow-hidden">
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
      ) : null}

      {activeTab === "followers" ? (
        <section>
          {isTabLoading ? (
            <LoadingList />
          ) : followers.length === 0 ? (
            <EmptyState
              icon={<UserPlus size={20} strokeWidth={1.75} />}
              title="Chưa có người theo dõi"
              description="Những người theo dõi bạn sẽ hiển thị tại đây để bạn có thể theo dõi lại."
            />
          ) : (
            <div className="surface-card divide-y divide-[var(--rule)] overflow-hidden">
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
          )}
        </section>
      ) : null}

      {activeTab === "followings" ? (
        <section>
          {isTabLoading ? (
            <LoadingList />
          ) : followings.length === 0 ? (
            <EmptyState
              icon={<UserCheck size={20} strokeWidth={1.75} />}
              title="Chưa theo dõi ai"
              description="Khám phá mục Gợi ý hoặc tìm kiếm để bắt đầu kết nối với bạn học."
            />
          ) : (
            <div className="surface-card divide-y divide-[var(--rule)] overflow-hidden">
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
      ) : null}

      {activeTab === "search" ? (
        <section>
          {!searchQuery.trim() ? (
            <EmptyState
              icon={<Search size={20} strokeWidth={1.75} />}
              title="Tìm kiếm mọi người"
              description="Nhập tên, @username, trường hoặc chuyên ngành vào ô tìm kiếm phía trên."
            />
          ) : isTabLoading ? (
            <LoadingList />
          ) : searchResults.length === 0 ? (
            <EmptyState
              icon={<Search size={20} strokeWidth={1.75} />}
              title="Không tìm thấy người dùng phù hợp"
              description={`Không có kết quả nào khớp với “${searchQuery.trim()}”.`}
            />
          ) : (
            <div className="surface-card divide-y divide-[var(--rule)] overflow-hidden">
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

const LoadingList = () => (
  <div className="surface-card divide-y divide-[var(--rule)] overflow-hidden">
    {Array.from({ length: 4 }).map((_, i) => (
      <div key={i} className="px-4 py-3.5 flex items-center gap-3">
        <Skeleton className="w-10 h-10 rounded-full" />
        <div className="flex-1 space-y-1.5">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-56 max-w-full" />
        </div>
        <Skeleton className="h-8 w-24" />
      </div>
    ))}
  </div>
);
