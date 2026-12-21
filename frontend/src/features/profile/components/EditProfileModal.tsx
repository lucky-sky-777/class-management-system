import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { useAuthStore } from "@features/auth/hooks/useAuthStore";
import { Modal } from "@shared/components/ui/Modal";
import { profileAPI } from "../api";
import type { TopicItem, UserProfile } from "../types";

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSaved: () => void;
}

const EditProfileForm: React.FC<{
  profile: UserProfile;
  onClose: () => void;
  onSaved: () => void;
}> = ({ profile, onClose, onSaved }) => {
  const showToast = useToastStore((state) => state.showToast);
  const { user: authUser, setUser } = useAuthStore();

  const [displayName, setDisplayName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone || "");
  const [school, setSchool] = useState(profile.school || "");
  const [major, setMajor] = useState(profile.major || "");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || "");
  const [allTopics, setAllTopics] = useState<TopicItem[]>([]);
  const [isLoadingTopics, setIsLoadingTopics] = useState(true);
  const [selectedTopicIds, setSelectedTopicIds] = useState<number[]>(
    (profile.topics || []).map((t) => t.id),
  );
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    profileAPI
      .getAllTopics()
      .then((res: unknown) => {
        if (cancelled) return;
        const list = Array.isArray(res)
          ? res
          : (res as { data?: TopicItem[] } | null)?.data || [];
        setAllTopics(list);
      })
      .catch(() => {
        if (!cancelled) setAllTopics([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingTopics(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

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

      showToast("Đã cập nhật hồ sơ cá nhân.", ToastType.SUCCESS);
      onSaved();
      onClose();
    } catch {
      showToast("Không thể cập nhật hồ sơ. Vui lòng thử lại.", ToastType.ERROR);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form id="edit-profile-form" onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="profile-display-name" className="label-ui">
          Tên hiển thị
        </label>
        <input
          id="profile-display-name"
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Nhập họ và tên..."
          className="input-ui"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="profile-school" className="label-ui">
            Trường học
          </label>
          <input
            id="profile-school"
            type="text"
            value={school}
            onChange={(e) => setSchool(e.target.value)}
            placeholder="Ví dụ: Đại học Quy Nhơn"
            className="input-ui"
          />
        </div>
        <div>
          <label htmlFor="profile-major" className="label-ui">
            Chuyên ngành
          </label>
          <input
            id="profile-major"
            type="text"
            value={major}
            onChange={(e) => setMajor(e.target.value)}
            placeholder="Ví dụ: Kỹ thuật phần mềm"
            className="input-ui"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="profile-phone" className="label-ui">
            Số điện thoại
          </label>
          <input
            id="profile-phone"
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="09xx xxx xxx"
            className="input-ui"
          />
        </div>
        <div>
          <label htmlFor="profile-avatar" className="label-ui">
            URL ảnh đại diện
          </label>
          <input
            id="profile-avatar"
            type="url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://..."
            className="input-ui"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="label-ui mb-0">Chủ đề quan tâm</span>
          {allTopics.length > 0 ? (
            <span className="text-[12px] text-[var(--ink-3)] tabular-nums">
              Đã chọn {selectedTopicIds.length}
            </span>
          ) : null}
        </div>

        <div className="min-h-[64px] max-h-36 overflow-y-auto p-3 bg-[var(--bg-surface-2)]/70 rounded-[var(--r-control)] border border-[var(--rule)]">
          {isLoadingTopics ? (
            <div className="flex items-center justify-center py-3">
              <Loader2
                size={16}
                className="animate-spin text-[var(--ink-3)]"
                aria-hidden="true"
              />
            </div>
          ) : allTopics.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {allTopics.map((topic) => {
                const selected = selectedTopicIds.includes(topic.id);
                return (
                  <button
                    key={topic.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleTopic(topic.id)}
                    className={`px-2.5 py-1 rounded-[8px] text-[12px] font-medium border transition-colors ${
                      selected
                        ? "bg-[var(--accent-fill)] text-white border-transparent"
                        : "bg-[var(--bg-surface)] text-[var(--ink-2)] border-[var(--rule-md)] hover:text-[var(--ink-1)]"
                    }`}
                  >
                    {topic.name}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-[12px] text-[var(--ink-3)] text-center py-2">
              Chưa có danh sách chủ đề.
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--rule)]">
        <button
          type="button"
          onClick={onClose}
          disabled={isSaving}
          className="btn-ui btn-ui-secondary"
        >
          Hủy
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="btn-ui btn-ui-primary"
        >
          {isSaving ? (
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
          ) : null}
          <span>{isSaving ? "Đang lưu..." : "Lưu thay đổi"}</span>
        </button>
      </div>
    </form>
  );
};

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  onSaved,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Chỉnh sửa hồ sơ">
      <EditProfileForm
        key={`${profile.id}-${isOpen ? "open" : "closed"}`}
        profile={profile}
        onClose={onClose}
        onSaved={onSaved}
      />
    </Modal>
  );
};
