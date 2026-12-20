import React, { useEffect, useState } from "react";
import { Button, UIInput } from "@/components/lg";
import { Modal } from "@shared/components/ui/Modal";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { useAuthStore } from "@features/auth/hooks/useAuthStore";
import { profileAPI } from "../api";
import type { TopicItem, UserProfile } from "../types";
import { cn } from "@/lib/cn";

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
          : (res as { data?: TopicItem[] })?.data || [];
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isSaving && onClose()}
      title="Chỉnh sửa hồ sơ cá nhân"
      footer={
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="ui"
            onClick={onClose}
            disabled={isSaving}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            form="edit-profile-form"
            variant="accent"
            size="ui"
            disabled={isSaving}
          >
            {isSaving ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
        </div>
      }
    >
      <form id="edit-profile-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="ep-name" className="text-ui-subhead text-ink-2">
            Tên hiển thị
          </label>
          <UIInput
            id="ep-name"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Nhập họ và tên..."
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ep-school" className="text-ui-subhead text-ink-2">
              Trường học
            </label>
            <UIInput
              id="ep-school"
              type="text"
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              placeholder="VD: Đại học Quy Nhơn"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ep-major" className="text-ui-subhead text-ink-2">
              Chuyên ngành
            </label>
            <UIInput
              id="ep-major"
              type="text"
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              placeholder="VD: Kỹ thuật phần mềm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ep-phone" className="text-ui-subhead text-ink-2">
              Số điện thoại
            </label>
            <UIInput
              id="ep-phone"
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="09xx xxx xxx"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ep-avatar" className="text-ui-subhead text-ink-2">
              URL ảnh đại diện
            </label>
            <UIInput
              id="ep-avatar"
              type="text"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-ui-subhead text-ink-2">Chủ đề quan tâm</span>
            {allTopics.length > 0 && (
              <span className="text-ui-caption tabular-nums text-ink-2">
                Đã chọn {selectedTopicIds.length}
              </span>
            )}
          </div>

          <div className="max-h-36 overflow-y-auto rounded-ui-card border border-hairline bg-surface-2/60 p-3">
            {isLoadingTopics ? (
              <div className="flex justify-center py-3">
                <div className="size-5 animate-spin rounded-pill border-2 border-hairline-strong border-t-accent-strong" />
              </div>
            ) : allTopics.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {allTopics.map((topic) => {
                  const selected = selectedTopicIds.includes(topic.id);
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => toggleTopic(topic.id)}
                      className={cn(
                        "lg-press inline-flex h-7 items-center rounded-pill px-3 text-ui-subhead transition-colors",
                        selected
                          ? "bg-accent-fill text-accent-ink"
                          : "border border-hairline-strong bg-surface text-ink-2 hover:text-ink",
                      )}
                    >
                      {topic.name}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="py-2 text-center text-ui-callout text-ink-2">
                Chưa có danh sách chủ đề từ hệ thống.
              </p>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
};
