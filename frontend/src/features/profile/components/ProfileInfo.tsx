import React, { useState } from "react";
import { Edit2 } from "lucide-react";
import type { UserProfile } from "@/features/profile/types";
import { Badge } from "@shared/components/ui/Badge";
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

  const infoRows = [
    { label: "Tên người dùng", value: profile.username ? `@${profile.username}` : null },
    { label: "Trường học", value: profile.school },
    { label: "Chuyên ngành", value: profile.major },
    { label: "Số điện thoại", value: profile.phone },
  ];

  return (
    <>
      <aside className="surface-card p-5 space-y-5">
        <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[var(--rule)]">
          <h2 className="text-[15px] font-semibold text-[var(--ink-1)] tracking-[-0.01em]">
            Thông tin cá nhân
          </h2>
          {isOwnProfile ? (
            <button
              type="button"
              onClick={() => setIsEditOpen(true)}
              aria-label="Chỉnh sửa hồ sơ"
              className="btn-ui btn-ui-ghost btn-ui-sm px-2"
            >
              <Edit2 size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>Sửa</span>
            </button>
          ) : null}
        </div>

        <dl className="space-y-3.5 text-[13px]">
          {infoRows.map((row) => (
            <div key={row.label} className="space-y-0.5">
              <dt className="text-[12px] text-[var(--ink-3)]">{row.label}</dt>
              <dd className="font-medium text-[var(--ink-1)] break-words">
                {row.value || "Chưa cập nhật"}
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
      </aside>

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
