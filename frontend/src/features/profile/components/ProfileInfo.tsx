import React, { useState } from "react";
import { Edit2 } from "lucide-react";
import type { UserProfile } from "@/features/profile/types";
import { EditProfileModal } from "./EditProfileModal";
import { Badge } from "@shared/components/ui/Badge";
import { Button } from "@shared/components/ui/Button";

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

  const fields = [
    { label: "Tên người dùng", value: profile.username ? `@${profile.username}` : null },
    { label: "Trường học", value: profile.school },
    { label: "Chuyên ngành", value: profile.major },
    { label: "Số điện thoại", value: profile.phone },
  ];

  return (
    <>
      <section className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--rule)] p-5 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[15px] font-semibold text-[var(--ink-1)]">
            Thông tin cá nhân
          </h2>
          {isOwnProfile ? (
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setIsEditOpen(true)}
              aria-label="Chỉnh sửa hồ sơ"
            >
              <Edit2 size={13} aria-hidden="true" />
              <span>Chỉnh sửa</span>
            </Button>
          ) : null}
        </div>

        <dl className="divide-y divide-[var(--rule)] text-[13px]">
          {fields.map((field) => (
            <div key={field.label} className="py-2.5 space-y-0.5">
              <dt className="text-[12px] text-[var(--ink-3)]">{field.label}</dt>
              <dd className="font-medium text-[var(--ink-1)] break-words">
                {field.value || "Chưa cập nhật"}
              </dd>
            </div>
          ))}
        </dl>

        {profile.topics && profile.topics.length > 0 ? (
          <div className="pt-4 border-t border-[var(--rule)] space-y-2.5">
            <h3 className="text-[12px] font-medium text-[var(--ink-3)]">
              Chủ đề quan tâm
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {profile.topics.map((topic) => (
                <Badge key={topic.id} tone="neutral">
                  {topic.name}
                </Badge>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {isOwnProfile ? (
        <EditProfileModal
          isOpen={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          profile={profile}
          onSaved={() => onProfileUpdated?.()}
        />
      ) : null}
    </>
  );
};
