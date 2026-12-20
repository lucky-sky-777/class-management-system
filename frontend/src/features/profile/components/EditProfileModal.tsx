// src/features/profile/components/EditProfileModal.tsx
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Loader2, Sparkles, UserCog, X } from "lucide-react";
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
  const [isLoadingTopics, setIsLoadingTopics] = useState(false);
  const [selectedTopicIds, setSelectedTopicIds] = useState<number[]>(
    (profile.topics || []).map((t) => t.id),
  );
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setDisplayName(profile.name);
    setPhone(profile.phone || "");
    setSchool(profile.school || "");
    setMajor(profile.major || "");
    setAvatarUrl(profile.avatarUrl || "");
    setSelectedTopicIds((profile.topics || []).map((t) => t.id));

    setIsLoadingTopics(true);
    profileAPI
      .getAllTopics()
      .then((res: unknown) => {
        const list = Array.isArray(res)
          ? res
          : (res as { data?: typeof allTopics } | null)?.data || [];
        setAllTopics(list);
      })
      .catch((err) => {
        console.error("Lỗi tải danh sách chủ đề:", err);
        setAllTopics([]);
      })
      .finally(() => setIsLoadingTopics(false));
  }, [isOpen, profile]);

  const toggleTopic = (topicId: number) => {
    setSelectedTopicIds((prev) =>
      prev.includes(topicId)
        ? prev.filter((id) => id !== topicId)
        : [...prev, topicId],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    if (allTopics.length > 0 && selectedTopicIds.length === 0) {
      showToast("Vui lòng chọn ít nhất 1 chủ đề quan tâm.", ToastType.ERROR);
      return;
    }

    setIsSaving(true);
    try {
      await profileAPI.updateUser(profile.id, {
        display_name: displayName.trim() || profile.username,
        phone: phone.trim(),
        school: school.trim(),
        major: major.trim(),
        avatar_url: avatarUrl.trim(),
      });

      if (allTopics.length > 0 && selectedTopicIds.length > 0) {
        await profileAPI.updateUserInterests(profile.id, selectedTopicIds);
      }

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

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity"
      onClick={() => !isSaving && onClose()}
    >
      <div
        className="bg-[var(--bg-surface)] w-full max-w-lg rounded-3xl border border-[var(--ink-1)]/20 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.35)] overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 bg-gradient-to-b from-[var(--primary)]/10 via-[var(--primary)]/3 to-transparent flex items-center justify-between gap-3.5">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--ink-1)]/15 flex items-center justify-center shrink-0">
              <UserCog size={20} />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[var(--ink-1)] tracking-tight">
                Chỉnh sửa hồ sơ cá nhân
              </h3>
              <p className="text-xs text-[var(--ink-2)] mt-0.5">
                Cập nhật thông tin hiển thị và chủ đề quan tâm
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="p-2 rounded-xl text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="overflow-y-auto custom-scrollbar"
        >
          <div className="px-6 py-4 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[var(--ink-1)] mb-1.5">
                Tên hiển thị
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Nhập họ và tên..."
                className="w-full px-3.5 py-2.5 text-sm !bg-[var(--bg-surface-2)] focus:!bg-[var(--bg-surface)] !text-[var(--ink-1)] placeholder:text-[var(--ink-3)] border border-[var(--ink-1)]/20 focus:border-[var(--primary)] rounded-xl outline-none transition-all [color-scheme:light_dark]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[var(--ink-1)] mb-1.5">
                  Trường học
                </label>
                <input
                  type="text"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  placeholder="VD: Đại học Quy Nhơn"
                  className="w-full px-3.5 py-2.5 text-sm !bg-[var(--bg-surface-2)] focus:!bg-[var(--bg-surface)] !text-[var(--ink-1)] placeholder:text-[var(--ink-3)] border border-[var(--ink-1)]/20 focus:border-[var(--primary)] rounded-xl outline-none transition-all [color-scheme:light_dark]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--ink-1)] mb-1.5">
                  Chuyên ngành
                </label>
                <input
                  type="text"
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  placeholder="VD: Kỹ thuật phần mềm"
                  className="w-full px-3.5 py-2.5 text-sm !bg-[var(--bg-surface-2)] focus:!bg-[var(--bg-surface)] !text-[var(--ink-1)] placeholder:text-[var(--ink-3)] border border-[var(--ink-1)]/20 focus:border-[var(--primary)] rounded-xl outline-none transition-all [color-scheme:light_dark]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[var(--ink-1)] mb-1.5">
                  Số điện thoại
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09xx xxx xxx"
                  className="w-full px-3.5 py-2.5 text-sm !bg-[var(--bg-surface-2)] focus:!bg-[var(--bg-surface)] !text-[var(--ink-1)] placeholder:text-[var(--ink-3)] border border-[var(--ink-1)]/20 focus:border-[var(--primary)] rounded-xl outline-none transition-all [color-scheme:light_dark]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--ink-1)] mb-1.5">
                  URL Ảnh đại diện
                </label>
                <input
                  type="text"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 text-sm !bg-[var(--bg-surface-2)] focus:!bg-[var(--bg-surface)] !text-[var(--ink-1)] placeholder:text-[var(--ink-3)] border border-[var(--ink-1)]/20 focus:border-[var(--primary)] rounded-xl outline-none transition-all [color-scheme:light_dark]"
                />
              </div>
            </div>

            {/* Luôn hiển thị phần Chủ đề quan tâm */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink-1)]">
                  <Sparkles size={13} className="text-[var(--primary)]" />
                  <span>Chủ đề quan tâm</span>
                </label>
                {allTopics.length > 0 && (
                  <span className="text-[11px] font-semibold text-[var(--ink-3)]">
                    Đã chọn {selectedTopicIds.length}
                  </span>
                )}
              </div>

              <div className="min-h-[64px] max-h-36 overflow-y-auto p-3 bg-[var(--bg-surface-2)]/60 rounded-2xl border border-[var(--ink-1)]/15 custom-scrollbar">
                {isLoadingTopics ? (
                  <div className="flex items-center justify-center py-3">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[var(--warm-400)]" />
                  </div>
                ) : allTopics.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {allTopics.map((topic) => {
                      const selected = selectedTopicIds.includes(topic.id);
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => toggleTopic(topic.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                            selected
                              ? "bg-[var(--primary)] text-white border-[var(--ink-1)]/20"
                              : "bg-[var(--bg-surface)] text-[var(--ink-2)] border-[var(--ink-1)]/15 hover:text-[var(--ink-1)]"
                          }`}
                        >
                          {topic.name}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-[var(--ink-3)] text-center py-2">
                    Chưa có danh sách chủ đề từ hệ thống.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="px-6 pb-6 pt-2 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="w-full py-2.5 text-xs font-bold text-[var(--ink-1)] bg-[var(--bg-surface-2)] hover:opacity-80 border border-[var(--ink-1)]/15 rounded-xl transition-all"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-2.5 text-xs font-bold text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] border border-[var(--ink-1)]/20 rounded-xl transition-all active:scale-95 disabled:opacity-60 inline-flex items-center justify-center gap-2"
            >
              {isSaving && <Loader2 size={14} className="animate-spin" />}
              <span>{isSaving ? "Đang lưu..." : "Lưu thay đổi"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};
