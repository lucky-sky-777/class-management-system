import React, { useState } from "react";
import { DescriptionList, Icons, UICard, UICardHeader } from "@/components/lg";
import { Badge, Button } from "@shared/components/ui";
import type { UserProfile } from "@/features/profile/types";
import { EditProfileModal } from "./EditProfileModal";

interface ProfileInfoProps {
  profile: UserProfile;
  isOwnProfile?: boolean;
  onProfileUpdated?: () => void;
}

export const ProfileInfo: React.FC<ProfileInfoProps> = ({
  profile,
  isOwnProfile = true,
  onProfileUpdated,
}) => {
  const [isEditOpen, setIsEditOpen] = useState(false);

  const items = [
    {
      label: "Tên người dùng",
      value: profile.username ? `@${profile.username}` : "Chưa cập nhật",
    },
    {
      label: "Trường học",
      value: profile.school || "Chưa cập nhật",
    },
    {
      label: "Chuyên ngành",
      value: profile.major || "Chưa cập nhật",
    },
    {
      label: "Số điện thoại",
      value: profile.phone || "Chưa cập nhật",
    },
  ];

  return (
    <>
      <UICard as="section">
        <UICardHeader
          title="Thông tin cá nhân"
          caption="Hồ sơ học tập và liên hệ"
          action={
            isOwnProfile ? (
              <Button
                variant="secondary"
                size="iconSm"
                onClick={() => setIsEditOpen(true)}
                aria-label="Chỉnh sửa hồ sơ"
                title="Chỉnh sửa hồ sơ"
              >
                <Icons.Edit size={16} />
              </Button>
            ) : undefined
          }
        />

        <DescriptionList items={items} />

        <div className="mt-4 space-y-2.5 border-t border-hairline pt-4">
          <h3 className="text-ui-subhead text-ink-2">Chủ đề quan tâm</h3>

          {profile.topics && profile.topics.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {profile.topics.map((topic) => (
                <Badge key={topic.id} variant="neutral">
                  {topic.name}
                </Badge>
              ))}
            </div>
          ) : isOwnProfile ? (
            <button
              type="button"
              onClick={() => setIsEditOpen(true)}
              className="text-ui-caption font-medium text-accent-strong hover:underline"
            >
              Thêm chủ đề quan tâm để nhận gợi ý phù hợp hơn
            </button>
          ) : (
            <p className="text-ui-caption text-ink-2">Chưa chọn chủ đề nào.</p>
          )}
        </div>
      </UICard>

      {isOwnProfile && (
        <EditProfileModal
          isOpen={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          profile={profile}
          onSaved={() => onProfileUpdated?.()}
        />
      )}
    </>
  );
};
