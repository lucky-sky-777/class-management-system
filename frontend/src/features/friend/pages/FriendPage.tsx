import { useState } from "react";
import { Icons } from "@shared/components/icons";
import { useFriendAction } from "../hooks/useFriendAction";
import { useFriendSuggestions } from "../hooks/useFriendSuggestions";
import { useFriendsDashboard, type FriendTabType } from "../hooks/useFriendsDashboard";
import { FriendSuggestionCard } from "../components/FriendSuggestionCard";
import { UserRelationCard } from "../components/UserRelationCard";
import { MutualFriendsModal } from "../components/MutualFriendsModal";
import { FriendshipStatus, type FriendshipStatusType } from "../types";
import {
  Button,
  Card,
  ConfirmModal,
  EmptyState,
  SearchInput,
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
    { id: "suggestions", label: "Gợi ý", count: suggestions.length },
    { id: "friends", label: "Bạn bè", count: summary.friend_count },
    { id: "followers", label: "Người theo dõi", count: summary.follower_count },
    { id: "followings", label: "Đang theo dõi", count: summary.following_count },
    { id: "search", label: "Tìm kiếm" },
  ];

  const fmt = new Intl.NumberFormat("vi-VN");

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Cộng đồng & Bạn bè
          </h1>
          <p className="mt-1 text-sm text-ink-2">
            Kết nối với bạn học cùng trường, chuyên ngành và theo dõi học liệu mới.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-ink-2">
          <span>
            <strong className="font-semibold tabular-nums text-ink">
              {fmt.format(summary.friend_count)}
            </strong>{" "}
            bạn bè
          </span>
          <span className="text-border-strong" aria-hidden="true">·</span>
          <span>
            <strong className="font-semibold tabular-nums text-ink">
              {fmt.format(summary.follower_count)}
            </strong>{" "}
            người theo dõi
          </span>
          <span className="text-border-strong" aria-hidden="true">·</span>
          <span>
            <strong className="font-semibold tabular-nums text-ink">
              {fmt.format(summary.following_count)}
            </strong>{" "}
            đang theo dõi
          </span>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1 sm:max-w-lg">
            <SearchInput
              value={searchQuery}
              onChange={handleSearchInputChange}
              placeholder="Tìm theo tên, @username, trường hoặc ngành…"
            />
          </div>

          {activeTab === "suggestions" && (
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
          )}
        </div>

        <Tabs
          items={tabs}
          value={activeTab}
          onChange={setActiveTab}
          variant="underline"
          ariaLabel="Danh mục cộng đồng"
        />
      </div>

      <div role="tabpanel">
        {activeTab === "suggestions" &&
          (isSuggestionsLoading ? (
            <LoadingGrid cols={3} />
          ) : suggestions.length === 0 ? (
            <Card>
              <EmptyState
                icon={<Icons.Users size={20} />}
                title="Chưa có gợi ý mới lúc này"
                description="Cập nhật trường, ngành và sở thích trong Hồ sơ cá nhân hoặc dùng thanh tìm kiếm để kết nối."
              />
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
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
            <LoadingGrid cols={2} />
          ) : friends.length === 0 ? (
            <Card>
              <EmptyState
                icon={<Icons.Users size={20} />}
                title="Bạn chưa có bạn bè nào"
                description="Khi hai người cùng theo dõi lẫn nhau, hệ thống tự động xác lập quan hệ bạn bè."
              />
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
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
            <LoadingGrid cols={2} />
          ) : followers.length === 0 ? (
            <Card>
              <EmptyState
                icon={<Icons.UserPlus size={20} />}
                title="Chưa có người theo dõi"
                description="Những người theo dõi bạn sẽ xuất hiện tại đây để bạn có thể theo dõi lại."
              />
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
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
            <LoadingGrid cols={2} />
          ) : followings.length === 0 ? (
            <Card>
              <EmptyState
                icon={<Icons.Check size={20} />}
                title="Bạn chưa theo dõi ai"
                description="Khám phá mục Gợi ý hoặc tìm kiếm để bắt đầu theo dõi bạn học."
              />
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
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
            <Card>
              <EmptyState
                icon={<Icons.Search size={20} />}
                title="Nhập từ khóa để tìm kiếm mọi người"
                description="Tìm theo họ tên, @username, trường học hoặc chuyên ngành đào tạo."
              />
            </Card>
          ) : isTabLoading ? (
            <LoadingGrid cols={2} />
          ) : searchResults.length === 0 ? (
            <Card>
              <EmptyState
                icon={<Icons.Search size={20} />}
                title="Không tìm thấy người dùng phù hợp"
                description={`Không có kết quả nào khớp với “${searchQuery.trim()}”.`}
              />
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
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
            <strong className="font-semibold text-ink">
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

const LoadingGrid = ({ cols }: { cols: 2 | 3 }) => (
  <div
    role="status"
    aria-label="Đang tải danh sách…"
    className={
      cols === 3
        ? "grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
        : "grid grid-cols-1 gap-3.5 md:grid-cols-2"
    }
  >
    {Array.from({ length: cols === 3 ? 6 : 4 }).map((_, idx) => (
      <Card key={idx} padded className="flex items-center gap-3.5">
        <Skeleton className="size-11 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </Card>
    ))}
  </div>
);
