import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { userProfilePath } from "@app/router/paths";
import { Icons } from "@shared/components/icons";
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
        icon={<Icons.Users size={20} />}
        title="Chưa có bạn bè chung"
        description="Khi hai bạn cùng kết nối với những thành viên khác, danh sách sẽ hiển thị tại đây."
        className="py-8"
      />
    );
  }

  return (
    <div className="divide-y divide-hairline">
      {friends.map((item) => {
        const name = item.display_name || item.username;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onClose();
              navigate(userProfilePath(item.id));
            }}
            className="flex w-full cursor-pointer items-center gap-3 rounded-ui-control px-2 py-2.5 text-left transition-colors hover:bg-canvas-subtle"
          >
            <Avatar src={item.avatar_url ?? undefined} name={name} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{name}</p>
              <p className="truncate text-xs text-ink-2">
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
