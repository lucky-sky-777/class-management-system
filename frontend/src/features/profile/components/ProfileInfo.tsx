import React, { useState } from "react";
import {
  Badge,
  Button,
  DescriptionList,
  Icons,
  UICard,
  UICardHeader,
} from "@/components/lg";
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
    { label: "Tên người dùng", value: profile.username || "Chưa cập nhật" },
    { label: "Trường học", value: profile.school || "Chưa cập nhật" },
    { label: "Chuyên ngành", value: profile.major || "Chưa cập nhật" },
    { label: "Số điện thoại", value: profile.phone || "Chưa cập nhật" },
  ];

  return (
    <>
      <UICard className="flex flex-col gap-4">
        <UICardHeader
          title="Giới thiệu bản thân"
          caption="Thông tin học tập và liên hệ"
          action={
            isOwnProfile ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-ui"
                onClick={() => setIsEditOpen(true)}
                aria-label="Chỉnh sửa hồ sơ"
              >
                <Icons.Edit size={16} />
              </Button>
            ) : undefined
          }
          className="mb-0"
        />

        <DescriptionList items={items} />

        {profile.topics && profile.topics.length > 0 && (
          <div className="border-t border-hairline pt-4">
            <h3 className="mb-2 text-ui-subhead text-ink-2">Chủ đề quan tâm</h3>
            <div className="flex flex-wrap gap-1.5">
              {profile.topics.map((topic) => (
                <Badge key={topic.id} tone="neutral" dot={false}>
                  {topic.name}
                </Badge>
              ))}
            </div>
          </div>
        )}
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
