import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users } from "lucide-react";
import {
  Avatar,
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
} from "@shared/components/ui";
import { friendAPI } from "../api";
import type { SocialUserDto } from "../types";

interface MutualFriendsModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetUserId: number | null;
  targetUserName?: string;
}

export const MutualFriendsModal: React.FC<MutualFriendsModalProps> = ({
  isOpen,
  onClose,
  targetUserId,
  targetUserName,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      title={targetUserName ? `Bạn chung với ${targetUserName}` : "Bạn chung"}
    >
      {isOpen && targetUserId ? (
        <MutualFriendsModalContent
          key={targetUserId}
          targetUserId={targetUserId}
          onClose={onClose}
        />
      ) : null}
    </Modal>
  );
};

const MutualFriendsModalContent: React.FC<{
  targetUserId: number;
  onClose: () => void;
}> = ({ targetUserId, onClose }) => {
  const navigate = useNavigate();
  const [friends, setFriends] = useState<SocialUserDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMutualFriends = useCallback(async (userId: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await friendAPI.getMutualFriends(userId);
      setFriends(res.data?.mutual_friends || []);
    } catch (err) {
      console.error("Lỗi tải danh sách bạn chung:", err);
      setFriends([]);
      setError("Không thể tải danh sách bạn chung. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    friendAPI
      .getMutualFriends(targetUserId)
      .then((res) => {
        if (!cancelled) setFriends(res.data?.mutual_friends || []);
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("Lỗi tải danh sách bạn chung:", err);
          setFriends([]);
          setError("Không thể tải danh sách bạn chung. Vui lòng thử lại.");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [targetUserId]);

  if (isLoading) {
    return <LoadingState size="sm" label="Đang tải danh sách bạn chung…" />;
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => loadMutualFriends(targetUserId)}
      />
    );
  }

  if (friends.length === 0) {
    return (
      <EmptyState
        icon={<Users size={20} />}
        title="Chưa có bạn bè chung"
        description="Khi hai bạn cùng kết nối với những thành viên khác, danh sách sẽ hiển thị tại đây."
        className="border-0 py-8"
      />
    );
  }

  return (
    <div className="divide-y divide-[var(--rule)] -mx-2">
      {friends.map((item) => {
        const name = item.display_name || item.username;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onClose();
              navigate(`/profile/${item.id}`);
            }}
            className="w-full flex items-center gap-3 py-2.5 px-2 hover:bg-[var(--bg-surface-2)] rounded-[var(--r-md)] transition-[background-color] duration-140 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            <Avatar src={item.avatar_url ?? undefined} name={name} size="md" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[var(--ink-1)] truncate">
                {name}
              </p>
              <p className="text-xs text-[var(--ink-3)] truncate">
                @{item.username}
                {item.school ? ` · ${item.school}` : ""}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
};
