// src/features/profile/components/ProfileInfo.tsx
import React, { useState } from "react";
import {
  Edit2,
  GraduationCap,
  BookOpen,
  Phone,
  AtSign,
  Sparkles,
} from "lucide-react";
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

  return (
    <>
      <div className="bg-[var(--bg-surface)] rounded-3xl border border-[var(--ink-1)]/15 p-5 sm:p-6 h-fit space-y-6">
        {/* Tiêu đề cột */}
        <div className="flex justify-between items-center pb-4 border-b border-[var(--ink-1)]/10">
          <div>
            <h2 className="text-base font-extrabold text-[var(--ink-1)] tracking-tight">
              Giới thiệu bản thân
            </h2>
            <p className="text-xs text-[var(--ink-3)] mt-0.5">
              Thông tin học tập và liên hệ
            </p>
          </div>
          {isOwnProfile && (
            <button
              type="button"
              onClick={() => setIsEditOpen(true)}
              title="Chỉnh sửa hồ sơ"
              className="p-2 rounded-xl text-[var(--ink-2)] hover:text-[var(--primary)] bg-[var(--bg-surface-2)] hover:bg-[var(--primary)]/10 border border-[var(--ink-1)]/15 transition-all active:scale-95"
            >
              <Edit2 size={15} />
            </button>
          )}
        </div>

        {/* Thông tin cơ bản */}
        <div className="space-y-3">
          <h3 className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
            Thông tin cá nhân
          </h3>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--bg-surface-2)]/60 border border-[var(--ink-1)]/10">
              <div className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--ink-1)]/10 flex items-center justify-center text-[var(--primary)] shrink-0">
                <AtSign size={15} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-[var(--ink-3)]">
                  Tên người dùng
                </p>
                <p className="font-bold text-[var(--ink-1)] truncate mt-0.5">
                  {profile.username || "Chưa cập nhật"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--bg-surface-2)]/60 border border-[var(--ink-1)]/10">
              <div className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--ink-1)]/10 flex items-center justify-center text-sky-500 shrink-0">
                <GraduationCap size={15} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-[var(--ink-3)]">
                  Trường học
                </p>
                <p className="font-bold text-[var(--ink-1)] truncate mt-0.5">
                  {profile.school || "Chưa cập nhật"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--bg-surface-2)]/60 border border-[var(--ink-1)]/10">
              <div className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--ink-1)]/10 flex items-center justify-center text-purple-500 shrink-0">
                <BookOpen size={15} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-[var(--ink-3)]">
                  Chuyên ngành
                </p>
                <p className="font-bold text-[var(--ink-1)] truncate mt-0.5">
                  {profile.major || "Chưa cập nhật"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--bg-surface-2)]/60 border border-[var(--ink-1)]/10">
              <div className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--ink-1)]/10 flex items-center justify-center text-amber-500 shrink-0">
                <Phone size={15} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-[var(--ink-3)]">
                  Số điện thoại
                </p>
                <p className="font-bold text-[var(--ink-1)] truncate mt-0.5">
                  {profile.phone || "Chưa cập nhật"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Chủ đề quan tâm */}
        {profile.topics && profile.topics.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-[var(--ink-1)]/10">
            <h3 className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
              Chủ đề quan tâm
            </h3>
            <div className="flex flex-wrap gap-2">
              {profile.topics.map((topic) => (
                <span
                  key={topic.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--ink-1)]/15 text-xs font-bold text-[var(--ink-1)]"
                >
                  <Sparkles size={12} className="text-[var(--primary)]" />
                  <span>{topic.name}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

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
