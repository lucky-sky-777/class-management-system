import { useState } from "react";
import { RefreshCw, Search, Sparkles, UserCheck, UserPlus, Users, X } from "lucide-react";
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
    { id: "suggestions", label: "Gợi ý kết bạn", count: suggestions.length },
    { id: "friends", label: "Bạn bè", count: summary.friend_count },
    { id: "followers", label: "Người theo dõi", count: summary.follower_count },
    { id: "followings", label: "Đang theo dõi", count: summary.following_count },
    { id: "search", label: "Tìm kiếm" },
  ];

  const statItems: Array<{
    id: FriendTabType;
    label: string;
    value: number;
    highlight?: boolean;
  }> = [
    { id: "friends", label: "Bạn bè", value: summary.friend_count },
    {
      id: "followers",
      label: "Theo dõi bạn",
      value: summary.follower_count,
      highlight: true,
    },
    { id: "followings", label: "Đang theo dõi", value: summary.following_count },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 pb-20">
      {/* Header + Stats */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink-1)] tracking-tight">
            Kết nối & bạn bè
          </h1>
          <p className="text-sm text-[var(--ink-3)] mt-1">
            Khám phá bạn học cùng lớp, bạn chung và những người cùng lĩnh vực quan tâm.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {statItems.map((stat) => {
            const isSelected = activeTab === stat.id;
            return (
              <button
                key={stat.id}
                type="button"
                onClick={() => setActiveTab(stat.id)}
                className={[
                  "rounded-[var(--r-xl)] border px-3 sm:px-4 py-3 text-left min-w-0",
                  "transition-[border-color,background-color,box-shadow,transform] duration-140 ease-[var(--ease-out)] active:scale-[0.98]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
                  isSelected
                    ? "bg-[var(--primary-fill)] border-[var(--primary-border)]"
                    : "bg-[var(--bg-surface)] border-[var(--rule)] hover:border-[var(--rule-md)]",
                ].join(" ")}
              >
                <div className="text-[11px] font-semibold text-[var(--ink-3)] truncate">
                  {stat.label}
                </div>
                <div
                  className={`text-xl sm:text-2xl font-bold tabular-nums mt-0.5 leading-tight ${
                    stat.highlight || isSelected
                      ? "text-[var(--primary)]"
                      : "text-[var(--ink-1)]"
                  }`}
                >
                  {new Intl.NumberFormat("vi-VN").format(stat.value)}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Tabs */}
      <div className="rounded-[var(--r-xl)] border border-[var(--rule)] bg-[var(--bg-surface)] p-4 pb-0 space-y-4 shadow-[var(--shadow-xs)]">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex-1 max-w-xl min-w-0">
            <Input
              type="search"
              value={searchQuery}
              aria-label="Tìm kiếm bạn học"
              onChange={(e) => handleSearchInputChange(e.target.value)}
              placeholder="Tìm theo tên, @username, trường hoặc ngành…"
              leftIcon={<Search size={16} />}
              className="[&::-webkit-search-cancel-button]:hidden"
              rightElement={
                searchQuery ? (
                  <button
                    type="button"
                    onClick={() => handleSearchInputChange("")}
                    aria-label="Xóa từ khóa tìm kiếm"
                    className="p-1 -mr-1 rounded-full text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                ) : null
              }
            />
          </div>

          {activeTab === "suggestions" && (
            <Button
              variant="secondary"
              size="md"
              onClick={refreshSuggestions}
              disabled={isSuggestionsLoading}
              leftIcon={
                <RefreshCw
                  size={15}
                  className={isSuggestionsLoading ? "animate-spin" : ""}
                  aria-hidden="true"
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
          ariaLabel="Danh mục bạn bè"
          className="border-b-0 -mx-1 px-1"
        />
      </div>

      {/* Content */}
      <div role="tabpanel">
        {activeTab === "suggestions" && (
          isSuggestionsLoading ? (
            <LoadingGrid cols={3} />
          ) : suggestions.length === 0 ? (
            <EmptyState
              icon={<Sparkles size={22} />}
              title="Chưa có gợi ý mới lúc này"
              description="Cập nhật trường, ngành và sở thích trong Hồ sơ cá nhân hoặc dùng thanh tìm kiếm để kết nối."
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
        )}

        {activeTab === "friends" && (
          isTabLoading ? (
            <LoadingGrid cols={2} />
          ) : friends.length === 0 ? (
            <EmptyState
              icon={<Users size={22} />}
              title="Bạn chưa có bạn bè nào"
              description="Khi hai người cùng theo dõi lẫn nhau, hệ thống tự động xác lập quan hệ bạn bè."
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
        )}

        {activeTab === "followers" && (
          isTabLoading ? (
            <LoadingGrid cols={2} />
          ) : followers.length === 0 ? (
            <EmptyState
              icon={<UserPlus size={22} />}
              title="Chưa có người theo dõi"
              description="Những người theo dõi bạn sẽ xuất hiện tại đây để bạn có thể theo dõi lại."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          )
        )}

        {activeTab === "followings" && (
          isTabLoading ? (
            <LoadingGrid cols={2} />
          ) : followings.length === 0 ? (
            <EmptyState
              icon={<UserCheck size={22} />}
              title="Bạn chưa theo dõi ai"
              description="Khám phá mục Gợi ý kết bạn hoặc tìm kiếm để bắt đầu theo dõi bạn học."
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
        )}

        {activeTab === "search" && (
          !searchQuery.trim() ? (
            <EmptyState
              icon={<Search size={22} />}
              title="Nhập từ khóa để tìm kiếm mọi người"
              description="Tìm theo họ tên, @username, trường học hoặc chuyên ngành đào tạo."
            />
          ) : isTabLoading ? (
            <LoadingGrid cols={2} />
          ) : searchResults.length === 0 ? (
            <EmptyState
              icon={<Search size={22} />}
              title="Không tìm thấy người dùng phù hợp"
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
        )}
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
            <strong className="text-[var(--ink-1)]">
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
        ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
        : "grid grid-cols-1 md:grid-cols-2 gap-4"
    }
  >
    {Array.from({ length: cols === 3 ? 6 : 4 }).map((_, idx) => (
      <div
        key={idx}
        className="rounded-[var(--r-xl)] border border-[var(--rule)] bg-[var(--bg-surface)] p-4 flex items-center gap-3.5"
      >
        <Skeleton className="w-12 h-12 rounded-full shrink-0" />
        <div className="flex-1 space-y-2 min-w-0">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
    ))}
  </div>
);
