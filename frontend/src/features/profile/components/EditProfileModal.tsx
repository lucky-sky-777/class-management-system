import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Modal } from "@shared/components/ui/Modal";
import { Button } from "@shared/components/ui/Button";
import { Input } from "@shared/components/ui/Input";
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

const EditProfileForm: React.FC<Omit<EditProfileModalProps, "isOpen">> = ({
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
    const controller = new AbortController();
    profileAPI
      .getAllTopics(controller.signal)
      .then((list) => {
        setAllTopics(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.error("Lỗi tải danh sách chủ đề:", err);
        setAllTopics([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingTopics(false);
      });
    return () => controller.abort();
  }, []);

  const toggleTopic = (topicId: number) => {
    setSelectedTopicIds((prev) =>
      prev.includes(topicId)
        ? prev.filter((id) => id !== topicId)
        : [...prev, topicId],
    );
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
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
      isOpen
      onClose={() => !isSaving && onClose()}
      title="Chỉnh sửa hồ sơ"
      description="Cập nhật thông tin hiển thị và chủ đề quan tâm"
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={isSaving}
          >
            Hủy bỏ
          </Button>
          <Button
            variant="accent"
            size="sm"
            onClick={() => void handleSubmit()}
            disabled={isSaving}
            isLoading={isSaving}
          >
            {isSaving ? (
              <Loader2 size={14} className="animate-spin" aria-hidden="true" />
            ) : null}
            <span>{isSaving ? "Đang lưu…" : "Lưu thay đổi"}</span>
          </Button>
        </>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <Input
          label="Tên hiển thị"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Nhập họ và tên…"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Trường học"
            value={school}
            onChange={(e) => setSchool(e.target.value)}
            placeholder="VD: Đại học Quy Nhơn"
          />
          <Input
            label="Chuyên ngành"
            value={major}
            onChange={(e) => setMajor(e.target.value)}
            placeholder="VD: Kỹ thuật phần mềm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Số điện thoại"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="09xx xxx xxx"
          />
          <Input
            label="URL ảnh đại diện"
            type="url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://…"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[13px] font-medium text-[var(--ink-1)]">
              Chủ đề quan tâm
            </span>
            {allTopics.length > 0 ? (
              <span className="text-xs text-[var(--ink-3)] tabular-nums">
                Đã chọn {selectedTopicIds.length}
              </span>
            ) : null}
          </div>

          <div className="min-h-[60px] max-h-40 overflow-y-auto p-3 bg-[var(--bg-surface-2)]/60 rounded-xl border border-[var(--rule)]">
            {isLoadingTopics ? (
              <div className="flex items-center justify-center py-3">
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-[var(--rule)] border-t-[var(--primary)]" />
              </div>
            ) : allTopics.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {allTopics.map((topic) => {
                  const selected = selectedTopicIds.includes(topic.id);
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleTopic(topic.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        selected
                          ? "bg-[var(--primary)] text-white border-transparent"
                          : "bg-[var(--bg-surface)] text-[var(--ink-2)] border-[var(--rule)] hover:text-[var(--ink-1)] hover:border-[var(--rule-md)]"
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
      </form>
    </Modal>
  );
};

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  profile,
  ...rest
}) => {
  if (!isOpen) return null;
  return <EditProfileForm key={String(profile.id)} profile={profile} {...rest} />;
};
