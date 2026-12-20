import React, { useEffect, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { useAuthStore } from "@features/auth/hooks/useAuthStore";
import { Avatar, Button, FormField, Input, Modal } from "@shared/components/ui";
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
  if (!isOpen) return null;
  return (
    <EditProfileModalContent
      key={String(profile.id)}
      isOpen={isOpen}
      onClose={onClose}
      profile={profile}
      onSaved={onSaved}
    />
  );
};

const EditProfileModalContent: React.FC<EditProfileModalProps> = ({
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
      .catch((err) => {
        if (cancelled) return;
        console.error("Lỗi tải danh sách chủ đề:", err);
        setAllTopics([]);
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
      onClose={isSaving ? () => {} : onClose}
      closeOnBackdrop={!isSaving}
      size="md"
      mobileSheet
      title="Chỉnh sửa hồ sơ cá nhân"
      subtitle="Cập nhật thông tin hiển thị và chủ đề quan tâm"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Hủy
          </Button>
          <Button
            type="submit"
            form="edit-profile-form"
            variant="primary"
            isLoading={isSaving}
            loadingText="Đang lưu…"
          >
            Lưu thay đổi
          </Button>
        </div>
      }
    >
      <form id="edit-profile-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-3 p-3 rounded-[var(--r-lg)] bg-[var(--bg-surface-2)] border border-[var(--rule)]">
          <Avatar src={avatarUrl.trim() || undefined} name={displayName || profile.username} size="lg" />
          <div className="min-w-0 flex-1">
            <FormField label="URL ảnh đại diện">
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  type="url"
                  inputMode="url"
                  spellCheck={false}
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                />
              )}
            </FormField>
          </div>
        </div>

        <FormField label="Tên hiển thị" required>
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Nhập họ và tên…"
              required
            />
          )}
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Trường học">
            {(fieldProps) => (
              <Input
                {...fieldProps}
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                placeholder="VD: Đại học Quy Nhơn…"
              />
            )}
          </FormField>
          <FormField label="Chuyên ngành">
            {(fieldProps) => (
              <Input
                {...fieldProps}
                type="text"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                placeholder="VD: Kỹ thuật phần mềm…"
              />
            )}
          </FormField>
        </div>

        <FormField label="Số điện thoại">
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="09xx xxx xxx"
            />
          )}
        </FormField>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-2)]">
              <Sparkles size={13} className="text-[var(--primary)]" aria-hidden="true" />
              <span>Chủ đề quan tâm</span>
            </span>
            {allTopics.length > 0 && (
              <span className="text-xs text-[var(--ink-3)] tabular-nums">
                Đã chọn {selectedTopicIds.length}
              </span>
            )}
          </div>

          <div className="min-h-[64px] max-h-40 overflow-y-auto p-3 bg-[var(--bg-surface-2)]/60 rounded-[var(--r-lg)] border border-[var(--rule)] custom-scrollbar">
            {isLoadingTopics ? (
              <div className="flex items-center justify-center py-3 text-[var(--ink-3)] gap-2 text-xs">
                <Loader2 size={15} className="animate-spin text-[var(--primary)]" aria-hidden="true" />
                <span>Đang tải chủ đề…</span>
              </div>
            ) : allTopics.length > 0 ? (
              <div role="group" aria-label="Chọn chủ đề quan tâm" className="flex flex-wrap gap-2">
                {allTopics.map((topic) => {
                  const selected = selectedTopicIds.includes(topic.id);
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleTopic(topic.id)}
                      className={[
                        "px-3 py-1.5 rounded-full text-xs font-semibold border",
                        "transition-[background-color,border-color,color,transform] duration-140 active:scale-[0.96]",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
                        selected
                          ? "bg-[var(--primary-solid)] text-white border-[var(--primary-solid)]"
                          : "bg-[var(--bg-surface)] text-[var(--ink-2)] border-[var(--rule-md)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]",
                      ].join(" ")}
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
      </form>
    </Modal>
  );
};
