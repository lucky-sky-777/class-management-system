import { useState } from "react";
import {
  Button,
  EmptyState,
  Icons,
  Metric,
  SearchField,
  Skeleton,
  Tabs,
  UICard,
  UISectionHeader,
} from "@/components/lg";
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

  const tabOptions: Array<{ value: FriendTabType; label: string }> = [
    { value: "suggestions", label: `Gợi ý (${suggestions.length})` },
    { value: "friends", label: `Bạn bè (${summary.friend_count})` },
    { value: "followers", label: `Theo dõi bạn (${summary.follower_count})` },
    { value: "followings", label: `Đang theo dõi (${summary.following_count})` },
    { value: "search", label: "Tìm kiếm" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <UISectionHeader
        title="Kết nối & Bạn bè"
        description="Khám phá bạn học cùng lớp, bạn chung và những người có cùng sở thích học tập."
      />

      <div className="grid grid-cols-1 gap-app-gap sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setActiveTab("friends")}
          className="text-left"
        >
          <Metric label="Bạn bè" value={summary.friend_count} />
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("followers")}
          className="text-left"
        >
          <Metric label="Theo dõi bạn" value={summary.follower_count} />
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("followings")}
          className="text-left"
        >
          <Metric label="Đang theo dõi" value={summary.following_count} />
        </button>
      </div>

      <UICard className="flex flex-col gap-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1 sm:max-w-md">
            <SearchField
              value={searchQuery}
              onChange={handleSearchInputChange}
              placeholder="Tìm theo tên, @username, trường hoặc ngành..."
            />
          </div>

          {activeTab === "suggestions" && (
            <Button
              type="button"
              variant="secondary"
              size="ui"
              disabled={isSuggestionsLoading}
              onClick={refreshSuggestions}
            >
              <Icons.Refresh
                size={16}
                className={isSuggestionsLoading ? "animate-spin" : undefined}
              />
              <span>Làm mới gợi ý</span>
            </Button>
          )}
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <Tabs
            aria-label="Danh mục bạn bè"
            size="sm"
            options={tabOptions}
            value={activeTab}
            onChange={(val) => setActiveTab(val as FriendTabType)}
          />
        </div>
      </UICard>

      {activeTab === "suggestions" && (
        <section>
          {isSuggestionsLoading ? (
            <LoadingGrid />
          ) : suggestions.length === 0 ? (
            <UICard>
              <EmptyState
                icon={<Icons.Users size={22} />}
                title="Chưa có gợi ý mới lúc này"
                body="Cập nhật trường, ngành và sở thích trong Hồ sơ cá nhân hoặc dùng thanh tìm kiếm để kết nối với bạn bè."
              />
            </UICard>
          ) : (
            <div className="grid grid-cols-1 gap-app-gap md:grid-cols-2 xl:grid-cols-3">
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
            <UICard>
              <EmptyState
                icon={<Icons.Users size={22} />}
                title="Bạn chưa có bạn bè nào"
                body="Khi hai người cùng theo dõi lẫn nhau, hệ thống sẽ tự động xác lập quan hệ bạn bè."
              />
            </UICard>
          ) : (
            <div className="grid grid-cols-1 gap-app-gap md:grid-cols-2">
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
            <UICard>
              <EmptyState
                icon={<Icons.UserPlus size={22} />}
                title="Chưa có người theo dõi"
                body="Những người theo dõi bạn sẽ xuất hiện tại đây để bạn có thể theo dõi lại."
              />
            </UICard>
          ) : (
            <div className="grid grid-cols-1 gap-app-gap md:grid-cols-2">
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
            <UICard>
              <EmptyState
                icon={<Icons.User size={22} />}
                title="Bạn chưa theo dõi ai"
                body="Khám phá mục Gợi ý hoặc tìm kiếm để bắt đầu theo dõi bạn học."
              />
            </UICard>
          ) : (
            <div className="grid grid-cols-1 gap-app-gap md:grid-cols-2">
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
            <UICard>
              <EmptyState
                icon={<Icons.Search size={22} />}
                title="Nhập từ khóa để tìm kiếm mọi người"
                body="Tìm theo họ tên, @username, trường học hoặc chuyên ngành đào tạo."
              />
            </UICard>
          ) : isTabLoading ? (
            <LoadingGrid />
          ) : searchResults.length === 0 ? (
            <UICard>
              <EmptyState
                icon={<Icons.Search size={22} />}
                title="Không tìm thấy người dùng phù hợp"
                body={`Không có kết quả nào khớp với "${searchQuery.trim()}".`}
              />
            </UICard>
          ) : (
            <div className="grid grid-cols-1 gap-app-gap md:grid-cols-2">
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
  <div className="grid grid-cols-1 gap-app-gap md:grid-cols-2 xl:grid-cols-3">
    {[0, 1, 2, 3].map((idx) => (
      <UICard key={idx} className="flex items-center gap-3">
        <Skeleton className="size-12 shrink-0 rounded-pill" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </UICard>
    ))}
  </div>
);
