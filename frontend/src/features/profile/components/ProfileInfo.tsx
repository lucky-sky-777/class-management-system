import React, { useState } from "react";
import { DescriptionList, Icons } from "@/components/lg";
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
      <section className="space-y-4 rounded-ui-card border border-hairline bg-surface p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-ui-title-3 text-ink">Thông tin cá nhân</h2>
          {isOwnProfile && (
            <Button
              variant="outline"
              size="xs"
              onClick={() => setIsEditOpen(true)}
              leftIcon={<Icons.Edit size={13} />}
            >
              Chỉnh sửa
            </Button>
          )}
        </div>

        <DescriptionList items={items} />

        <div className="space-y-2 border-t border-hairline pt-4">
          <h3 className="text-ui-subhead font-medium text-ink-2">
            Chủ đề quan tâm
          </h3>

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
      </section>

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
