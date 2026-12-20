import React, { useState } from "react";
import {
  Edit2,
  GraduationCap,
  BookOpen,
  Phone,
  AtSign,
  Sparkles,
} from "lucide-react";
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

  const rows = [
    {
      label: "Tên người dùng",
      value: profile.username ? `@${profile.username}` : "Chưa cập nhật",
      icon: AtSign,
      iconClass: "text-[var(--primary)]",
      mono: true,
    },
    {
      label: "Trường học",
      value: profile.school || "Chưa cập nhật",
      icon: GraduationCap,
      iconClass: "text-[var(--sky)]",
    },
    {
      label: "Chuyên ngành",
      value: profile.major || "Chưa cập nhật",
      icon: BookOpen,
      iconClass: "text-[var(--violet)]",
    },
    {
      label: "Số điện thoại",
      value: profile.phone || "Chưa cập nhật",
      icon: Phone,
      iconClass: "text-[var(--amber)]",
      tabular: true,
    },
  ];

  return (
    <>
      <section
        aria-labelledby="profile-info-heading"
        className="rounded-[var(--r-xl)] border border-[var(--rule)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--rule)]">
          <div className="min-w-0">
            <h2
              id="profile-info-heading"
              className="text-base font-bold text-[var(--ink-1)] tracking-tight"
            >
              Thông tin cá nhân
            </h2>
            <p className="text-xs text-[var(--ink-3)] mt-0.5">
              Hồ sơ học tập và liên hệ
            </p>
          </div>
          {isOwnProfile && (
            <Button
              variant="secondary"
              size="iconSm"
              onClick={() => setIsEditOpen(true)}
              aria-label="Chỉnh sửa hồ sơ"
              title="Chỉnh sửa hồ sơ"
            >
              <Edit2 size={15} aria-hidden="true" />
            </Button>
          )}
        </div>

        <dl className="space-y-2.5">
          {rows.map((row) => {
            const Icon = row.icon;
            const isEmpty = row.value === "Chưa cập nhật";
            return (
              <div
                key={row.label}
                className="flex items-center gap-3 p-3 rounded-[var(--r-lg)] bg-[var(--bg-surface-2)]/70 border border-[var(--rule)]"
              >
                <div
                  className={`w-8 h-8 rounded-[var(--r-md)] bg-[var(--bg-surface)] border border-[var(--rule)] flex items-center justify-center shrink-0 ${row.iconClass}`}
                  aria-hidden="true"
                >
                  <Icon size={15} />
                </div>
                <div className="min-w-0 flex-1">
                  <dt className="text-[11px] font-medium text-[var(--ink-3)] leading-tight">
                    {row.label}
                  </dt>
                  <dd
                    className={[
                      "text-sm mt-0.5 break-words",
                      isEmpty
                        ? "text-[var(--ink-3)] italic font-normal"
                        : "text-[var(--ink-1)] font-semibold",
                      row.tabular ? "tabular-nums" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {row.value}
                  </dd>
                </div>
              </div>
            );
          })}
        </dl>

        <div className="pt-4 border-t border-[var(--rule)] space-y-2.5">
          <h3 className="text-xs font-semibold text-[var(--ink-2)] flex items-center gap-1.5">
            <Sparkles size={13} className="text-[var(--primary)]" aria-hidden="true" />
            <span>Chủ đề quan tâm</span>
          </h3>

          {profile.topics && profile.topics.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {profile.topics.map((topic) => (
                <Badge key={topic.id} variant="primary" size="md">
                  {topic.name}
                </Badge>
              ))}
            </div>
          ) : isOwnProfile ? (
            <button
              type="button"
              onClick={() => setIsEditOpen(true)}
              className="text-xs font-semibold text-[var(--primary)] hover:underline rounded-[var(--r-xs)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              Thêm chủ đề quan tâm để nhận gợi ý phù hợp hơn
            </button>
          ) : (
            <p className="text-xs text-[var(--ink-3)]">Chưa chọn chủ đề nào.</p>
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
