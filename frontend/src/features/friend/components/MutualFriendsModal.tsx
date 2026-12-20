import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { EmptyState, Icons } from "@/components/lg";
import { Modal } from "@shared/components/ui/Modal";
import { Avatar } from "@shared/components/ui/Avatar";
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
  const navigate = useNavigate();
  const [friends, setFriends] = useState<SocialUserDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !targetUserId) {
      return;
    }
    let cancelled = false;
    const load = async () => {
      setIsLoading(true);
      try {
        const res = await friendAPI.getMutualFriends(targetUserId);
        if (!cancelled) {
          setFriends(res.data?.mutual_friends || []);
        }
      } catch (err) {
        console.error("Lỗi tải danh sách bạn chung:", err);
        if (!cancelled) {
          setFriends([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [isOpen, targetUserId]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={targetUserName ? `Bạn chung với ${targetUserName}` : "Bạn chung"}
    >
      {isLoading ? (
        <div className="flex flex-col items-center justify-center gap-2 py-8">
          <div className="size-6 animate-spin rounded-pill border-2 border-hairline-strong border-t-accent-strong" />
          <span className="text-ui-callout text-ink-2">
            Đang tải danh sách bạn chung...
          </span>
        </div>
      ) : friends.length === 0 ? (
        <EmptyState
          icon={<Icons.Users size={20} />}
          title="Chưa có bạn bè chung"
          body="Khi hai bạn có chung bạn bè, danh sách sẽ hiển thị tại đây."
        />
      ) : (
        <div className="max-h-80 divide-y divide-hairline overflow-y-auto">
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
                className="flex w-full items-center gap-3 rounded-ui-control px-2 py-2.5 text-left transition-colors hover:bg-ink/[0.04]"
              >
                <Avatar src={item.avatar_url ?? undefined} name={name} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-ui-headline text-ink">{name}</p>
                  <p className="truncate text-ui-subhead text-ink-2">
                    @{item.username}
                    {item.school ? ` · ${item.school}` : ""}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </Modal>
  );
};
