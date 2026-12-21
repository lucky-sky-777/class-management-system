import { useState } from "react";
import { Icons } from "@/components/lg";
import { useFriendAction } from "../hooks/useFriendAction";
import { useFriendSuggestions } from "../hooks/useFriendSuggestions";
import { useFriendsDashboard, type FriendTabType } from "../hooks/useFriendsDashboard";
import { FriendSuggestionCard } from "../components/FriendSuggestionCard";
import { UserRelationCard } from "../components/UserRelationCard";
import { MutualFriendsModal } from "../components/MutualFriendsModal";
import { FriendshipStatus, type FriendshipStatusType } from "../types";
import {
  Button,
  ConfirmModal,
  EmptyState,
  Input,
  MetricStrip,
  PageHeader,
  Skeleton,
  Tabs,
  type TabItem,
} from "@shared/components/ui";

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

  const [confirmRemoveFollower, setConfirmRemoveFollower] = useState<{
    isOpen: boolean;
    userId: number | null;
    name: string;
  }>({ isOpen: false, userId: null, name: "" });

  const handleOpenMutual = (userId: number, displayName: string) => {
    setMutualModal({ isOpen: true, userId, name: displayName });
  };

  const handleStatusChange = (userId: number, newStatus: FriendshipStatusType) => {
    syncAfterRelationChange(userId, newStatus);
    updateSuggestionStatus(userId, newStatus);
  };

  const handleConfirmRemoveFollower = async () => {
    if (!confirmRemoveFollower.userId) return;
    const ok = await removeFollowerUser(confirmRemoveFollower.userId);
    if (ok) {
      removeFollowerFromList(confirmRemoveFollower.userId);
    }
    setConfirmRemoveFollower({ isOpen: false, userId: null, name: "" });
  };

  const tabs: TabItem<FriendTabType>[] = [
    { id: "suggestions", label: "Gợi ý kết nối", count: suggestions.length },
    { id: "friends", label: "Bạn bè", count: summary.friend_count },
    { id: "followers", label: "Người theo dõi", count: summary.follower_count },
    { id: "followings", label: "Đang theo dõi", count: summary.following_count },
    { id: "search", label: "Tìm kiếm" },
  ];

  const fmt = new Intl.NumberFormat("vi-VN");

  return (
    <div className="space-y-5">
      <PageHeader
        headingAs="h2"
        title="Mạng lưới học tập"
        description="Kết nối bạn học cùng trường, cùng ngành và quản lý người theo dõi."
        actions={
          activeTab === "suggestions" ? (
            <Button
              variant="outline"
              size="md"
              onClick={refreshSuggestions}
              disabled={isSuggestionsLoading}
              leftIcon={
                <Icons.Refresh
                  size={15}
                  className={isSuggestionsLoading ? "animate-spin" : ""}
                />
              }
            >
              Làm mới gợi ý
            </Button>
          ) : undefined
        }
      />

      <MetricStrip
        items={[
          {
            id: "friends",
            label: "Bạn bè",
            value: fmt.format(summary.friend_count),
            onClick: () => setActiveTab("friends"),
            active: activeTab === "friends",
          },
          {
            id: "followers",
            label: "Người theo dõi bạn",
            value: fmt.format(summary.follower_count),
            onClick: () => setActiveTab("followers"),
            active: activeTab === "followers",
          },
          {
            id: "followings",
            label: "Đang theo dõi",
            value: fmt.format(summary.following_count),
            onClick: () => setActiveTab("followings"),
            active: activeTab === "followings",
          },
        ]}
      />

      <div className="flex flex-col justify-between gap-3 border-b border-hairline sm:flex-row sm:items-center">
        <Tabs
          items={tabs}
          value={activeTab}
          onChange={setActiveTab}
          ariaLabel="Danh mục mạng lưới bạn bè"
          className="border-b-0 sm:flex-1"
        />

        <div className="w-full pb-3 sm:w-72 sm:pb-2">
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearchInputChange(e.target.value)}
            placeholder="Tìm tên, @username, trường, ngành…"
            aria-label="Tìm kiếm người dùng"
            leftIcon={<Icons.Search size={15} />}
          />
        </div>
      </div>

      <div role="tabpanel">
        {activeTab === "suggestions" &&
          (isSuggestionsLoading ? (
            <LoadingList count={6} grid />
          ) : suggestions.length === 0 ? (
            <div className="rounded-ui-card border border-hairline bg-surface">
              <EmptyState
                icon={<Icons.Users size={22} />}
                title="Chưa có gợi ý mới lúc này"
                description="Cập nhật trường, ngành và sở thích trong Hồ sơ cá nhân hoặc dùng thanh tìm kiếm để kết nối."
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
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
          ))}

        {activeTab === "friends" &&
          (isTabLoading ? (
            <LoadingList count={4} />
          ) : friends.length === 0 ? (
            <div className="rounded-ui-card border border-hairline bg-surface">
              <EmptyState
                icon={<Icons.Users size={22} />}
                title="Bạn chưa có bạn bè nào"
                description="Khi hai người cùng theo dõi lẫn nhau, hệ thống tự động xác lập quan hệ bạn bè."
              />
            </div>
          ) : (
            <div className="divide-y divide-hairline overflow-hidden rounded-ui-card border border-hairline bg-surface">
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
          ))}

        {activeTab === "followers" &&
          (isTabLoading ? (
            <LoadingList count={4} />
          ) : followers.length === 0 ? (
            <div className="rounded-ui-card border border-hairline bg-surface">
              <EmptyState
                icon={<Icons.UserPlus size={22} />}
                title="Chưa có người theo dõi"
                description="Những người theo dõi bạn sẽ xuất hiện tại đây để bạn có thể theo dõi lại."
              />
            </div>
          ) : (
            <div className="divide-y divide-hairline overflow-hidden rounded-ui-card border border-hairline bg-surface">
              {followers.map((item) => {
                const name = item.requester.display_name || item.requester.username;
                return (
                  <UserRelationCard
                    key={item.id}
                    user={item.requester}
                    status={item.relationship_status ?? FriendshipStatus.FOLLOWER}
                    mutualCount={item.mutual_friend_count ?? 0}
                    onStatusChange={handleStatusChange}
                    onOpenMutualFriends={handleOpenMutual}
                    onRemoveFollower={(id) =>
                      setConfirmRemoveFollower({ isOpen: true, userId: id, name })
                    }
                    isRemovingFollower={Boolean(loadingIds[item.requester.id])}
                  />
                );
              })}
            </div>
          ))}

        {activeTab === "followings" &&
          (isTabLoading ? (
            <LoadingList count={4} />
          ) : followings.length === 0 ? (
            <div className="rounded-ui-card border border-hairline bg-surface">
              <EmptyState
                icon={<Icons.Check size={22} />}
                title="Bạn chưa theo dõi ai"
                description="Khám phá mục Gợi ý hoặc tìm kiếm để bắt đầu theo dõi bạn học."
              />
            </div>
          ) : (
            <div className="divide-y divide-hairline overflow-hidden rounded-ui-card border border-hairline bg-surface">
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
          ))}

        {activeTab === "search" &&
          (!searchQuery.trim() ? (
            <div className="rounded-ui-card border border-hairline bg-surface">
              <EmptyState
                icon={<Icons.Search size={22} />}
                title="Nhập từ khóa để tìm kiếm mọi người"
                description="Tìm theo họ tên, @username, trường học hoặc chuyên ngành đào tạo."
              />
            </div>
          ) : isTabLoading ? (
            <LoadingList count={4} />
          ) : searchResults.length === 0 ? (
            <div className="rounded-ui-card border border-hairline bg-surface">
              <EmptyState
                icon={<Icons.Search size={22} />}
                title="Không tìm thấy người dùng phù hợp"
                description={`Không có kết quả nào khớp với “${searchQuery.trim()}”.`}
              />
            </div>
          ) : (
            <div className="divide-y divide-hairline overflow-hidden rounded-ui-card border border-hairline bg-surface">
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
          ))}
      </div>

      <MutualFriendsModal
        isOpen={mutualModal.isOpen}
        onClose={() => setMutualModal({ isOpen: false, userId: null, name: "" })}
        targetUserId={mutualModal.userId}
        targetUserName={mutualModal.name}
      />

      <ConfirmModal
        isOpen={confirmRemoveFollower.isOpen}
        onClose={() =>
          setConfirmRemoveFollower({ isOpen: false, userId: null, name: "" })
        }
        onConfirm={handleConfirmRemoveFollower}
        isLoading={Boolean(
          confirmRemoveFollower.userId && loadingIds[confirmRemoveFollower.userId],
        )}
        variant="danger"
        title="Gỡ người theo dõi?"
        description={
          <>
            Bạn có chắc chắn muốn gỡ{" "}
            <strong className="font-medium text-ink">
              {confirmRemoveFollower.name}
            </strong>{" "}
            khỏi danh sách theo dõi bạn không?
          </>
        }
        confirmText="Gỡ theo dõi"
      />
    </div>
  );
};

const LoadingList = ({ count, grid = false }: { count: number; grid?: boolean }) => (
  <div
    role="status"
    aria-label="Đang tải danh sách…"
    className={
      grid
        ? "grid grid-cols-1 gap-3 md:grid-cols-2"
        : "divide-y divide-hairline overflow-hidden rounded-ui-card border border-hairline bg-surface"
    }
  >
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className={
          grid
            ? "flex items-center gap-3.5 rounded-ui-card border border-hairline bg-surface p-4"
            : "flex items-center gap-3.5 p-4"
        }
      >
        <Skeleton className="size-11 shrink-0 rounded-pill" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
    ))}
  </div>
);
