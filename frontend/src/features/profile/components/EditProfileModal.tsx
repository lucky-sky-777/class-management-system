import React, { useEffect, useState } from "react";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";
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
      subtitle="Cập nhật thông tin hiển thị và chủ đề quan tâm."
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" size="sm" onClick={onClose} disabled={isSaving}>
            Hủy
          </Button>
          <Button
            type="submit"
            form="edit-profile-form"
            variant="primary"
            size="sm"
            isLoading={isSaving}
            loadingText="Đang lưu…"
          >
            Lưu thay đổi
          </Button>
        </div>
      }
    >
      <form id="edit-profile-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-3 rounded-lg border border-hairline bg-surface-2/60 p-3">
          <Avatar
            src={avatarUrl.trim() || undefined}
            name={displayName || profile.username}
            size="lg"
          />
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

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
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
            <span className="text-xs font-medium text-ink-2">
              Chủ đề quan tâm
            </span>
            {allTopics.length > 0 && (
              <span className="text-xs tabular-nums text-ink-3">
                Đã chọn {selectedTopicIds.length}
              </span>
            )}
          </div>

          <div className="custom-scrollbar max-h-40 min-h-16 overflow-y-auto rounded-lg border border-hairline bg-surface-2/60 p-3">
            {isLoadingTopics ? (
              <div className="flex items-center justify-center gap-2 py-3 text-xs text-ink-2">
                <Icons.Refresh size={14} className="animate-spin" />
                <span>Đang tải chủ đề…</span>
              </div>
            ) : allTopics.length > 0 ? (
              <div
                role="group"
                aria-label="Chọn chủ đề quan tâm"
                className="flex flex-wrap gap-2"
              >
                {allTopics.map((topic) => {
                  const selected = selectedTopicIds.includes(topic.id);
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleTopic(topic.id)}
                      className={cn(
                        "h-7 cursor-pointer rounded-md border px-2.5 text-xs font-medium transition-colors duration-fast",
                        selected
                          ? "border-accent-strong bg-accent-fill text-accent-ink"
                          : "border-hairline-strong bg-surface text-ink-2 hover:bg-surface-2 hover:text-ink",
                      )}
                    >
                      {topic.name}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="py-2 text-center text-xs text-ink-3">
                Chưa có danh sách chủ đề từ hệ thống.
              </p>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
};
