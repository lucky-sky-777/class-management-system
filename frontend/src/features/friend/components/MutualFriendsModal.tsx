import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Users } from "lucide-react";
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
                <div className="flex flex-col items-center justify-center py-8 gap-2">
                    <Loader2 size={20} className="animate-spin text-[var(--ink-3)]" aria-hidden="true" />
                    <span className="text-[12px] text-[var(--ink-3)]">Đang tải danh sách bạn chung...</span>
                </div>
            ) : friends.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center gap-2">
                    <Users size={24} className="text-[var(--ink-4)]" strokeWidth={1.5} aria-hidden="true" />
                    <p className="text-[13px] text-[var(--ink-2)]">Chưa có bạn bè chung nào.</p>
                </div>
            ) : (
                <div className="max-h-[360px] overflow-y-auto divide-y divide-[var(--rule)]">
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
                                className="w-full flex items-center gap-3 py-3 px-2 hover:bg-[var(--bg-surface-2)] rounded-[var(--r-control)] transition-colors text-left"
                            >
                                <Avatar
                                    src={item.avatar_url ?? undefined}
                                    name={name}
                                    size="md"
                                />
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
            )}
        </Modal>
    );
};
