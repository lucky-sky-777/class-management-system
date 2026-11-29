import React, { useEffect, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { Modal } from "@shared/components/ui/Modal";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { useAuthStore } from "@features/auth/hooks/useAuthStore";
import { profileAPI } from "../api";
import type { TopicItem, UserProfile } from "../types";

interface EditProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
    profile: UserProfile;
    onSaved: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
    isOpen,
    onClose,
    profile,
    onSaved,
}) => {
    const showToast = useToastStore((state) => state.showToast);
    const { user: authUser, setUser } = useAuthStore();

    const [displayName, setDisplayName] = useState(profile.name);
    const [phone, setPhone] = useState(profile.phone || "");
    const [school, setSchool] = useState(profile.school || "");
    const [major, setMajor] = useState(profile.major || "");
    const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || "");

    const [allTopics, setAllTopics] = useState<TopicItem[]>([]);
    const [selectedTopicIds, setSelectedTopicIds] = useState<number[]>(
        profile.topics.map((t) => t.id)
    );
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setDisplayName(profile.name);
        setPhone(profile.phone || "");
        setSchool(profile.school || "");
        setMajor(profile.major || "");
        setAvatarUrl(profile.avatarUrl || "");
        setSelectedTopicIds(profile.topics.map((t) => t.id));

        profileAPI
            .getAllTopics()
            .then((list) => setAllTopics(list))
            .catch((err) => console.error("Lỗi tải danh sách chủ đề:", err));
    }, [isOpen, profile]);

    const toggleTopic = (topicId: number) => {
        setSelectedTopicIds((prev) =>
            prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId]
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isSaving) return;
        setIsSaving(true);
        try {
            await profileAPI.updateUser(profile.id, {
                display_name: displayName.trim() || profile.username,
                phone: phone.trim(),
                school: school.trim(),
                major: major.trim(),
                avatar_url: avatarUrl.trim(),
            });
            await profileAPI.updateUserInterests(profile.id, selectedTopicIds);

            if (authUser && String(authUser.id) === String(profile.id)) {
                setUser({
                    ...authUser,
                    displayName: displayName.trim() || authUser.displayName,
                    avatarUrl: avatarUrl.trim() || authUser.avatarUrl,
                    phone: phone.trim() || authUser.phone,
                });
            }

            showToast("Đã cập nhật hồ sơ cá nhân!", ToastType.SUCCESS);
            onSaved();
            onClose();
        } catch (err) {
            console.error("Lỗi cập nhật hồ sơ:", err);
            showToast("Không thể cập nhật hồ sơ. Vui lòng thử lại.", ToastType.ERROR);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Chỉnh sửa hồ sơ cá nhân">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block mb-1.5">Tên hiển thị</label>
                    <input
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Nhập họ và tên..."
                        className="w-full px-3.5 py-2 text-sm bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-md)] text-[var(--ink-1)] focus:outline-none focus:border-[var(--primary)]"
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label className="block mb-1.5">Trường học</label>
                        <input
                            type="text"
                            value={school}
                            onChange={(e) => setSchool(e.target.value)}
                            placeholder="VD: Đại học Quy Nhơn"
                            className="w-full px-3.5 py-2 text-sm bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-md)] text-[var(--ink-1)] focus:outline-none focus:border-[var(--primary)]"
                        />
                    </div>
                    <div>
                        <label className="block mb-1.5">Chuyên ngành</label>
                        <input
                            type="text"
                            value={major}
                            onChange={(e) => setMajor(e.target.value)}
                            placeholder="VD: Kỹ thuật phần mềm"
                            className="w-full px-3.5 py-2 text-sm bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-md)] text-[var(--ink-1)] focus:outline-none focus:border-[var(--primary)]"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label className="block mb-1.5">Số điện thoại</label>
                        <input
                            type="text"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="09xx xxx xxx"
                            className="w-full px-3.5 py-2 text-sm bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-md)] text-[var(--ink-1)] focus:outline-none focus:border-[var(--primary)]"
                        />
                    </div>
                    <div>
                        <label className="block mb-1.5">URL Ảnh đại diện</label>
                        <input
                            type="text"
                            value={avatarUrl}
                            onChange={(e) => setAvatarUrl(e.target.value)}
                            placeholder="https://..."
                            className="w-full px-3.5 py-2 text-sm bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-md)] text-[var(--ink-1)] focus:outline-none focus:border-[var(--primary)]"
                        />
                    </div>
                </div>

                {allTopics.length > 0 && (
                    <div>
                        <label className="flex items-center gap-1.5 mb-2">
                            <Sparkles size={12} className="text-[var(--primary)]" />
                            <span>Chủ đề quan tâm (dùng cho gợi ý kết bạn & tài liệu)</span>
                        </label>
                        <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-2 bg-[var(--bg-surface-2)] rounded-[var(--r-md)] border border-[var(--rule)]">
                            {allTopics.map((topic) => {
                                const selected = selectedTopicIds.includes(topic.id);
                                return (
                                    <button
                                        key={topic.id}
                                        type="button"
                                        onClick={() => toggleTopic(topic.id)}
                                        className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                                            selected
                                                ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                                                : "bg-[var(--bg-surface)] text-[var(--ink-2)] border-[var(--rule)] hover:border-[var(--primary)]"
                                        }`}
                                    >
                                        {topic.name}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                <div className="flex justify-end gap-2 pt-3 border-t border-[var(--rule)]">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-xs font-semibold rounded-[var(--r-md)] bg-[var(--bg-surface-2)] text-[var(--ink-2)] hover:bg-[var(--bg-surface-3)] transition-colors"
                    >
                        Hủy
                    </button>
                    <button
                        type="submit"
                        disabled={isSaving}
                        className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold rounded-[var(--r-md)] bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] transition-colors disabled:opacity-60"
                    >
                        {isSaving && <Loader2 size={14} className="animate-spin" />}
                        <span>Lưu thay đổi</span>
                    </button>
                </div>
            </form>
        </Modal>
    );
};
