// src/features/profile/components/ProfileHeader.tsx
import React, { useState } from "react";
import {
  Camera,
  Link as LinkIcon,
  Check,
  FileText,
  Download,
  Users,
} from "lucide-react";
import type { UserProfile } from "@/features/profile/types";
import type { FriendshipStatusType } from "@features/friend";

interface ProfileHeaderProps {
  profile: UserProfile;
  isOwnProfile?: boolean;
  onRelationshipChange?: (status: FriendshipStatusType) => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  profile,
  isOwnProfile = true,
}) => {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const subtitle =
    [profile.major, profile.school].filter(Boolean).join(" • ") ||
    profile.title ||
    "Thành viên cộng đồng học tập";

  return (
    <div className="bg-[var(--bg-surface)] rounded-3xl border border-[var(--ink-1)]/15 overflow-hidden mb-6">
      {/* Cover Bìa */}
      <div className="h-44 sm:h-52 bg-gradient-to-r from-[var(--primary)] via-[#4F46E5] to-[#0EA5E9] relative group overflow-hidden">
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />
        {isOwnProfile && (
          <button
            type="button"
            className="absolute top-4 right-4 inline-flex items-center gap-2 px-3 py-1.5 bg-black/30 hover:bg-black/50 text-white text-xs font-bold rounded-xl backdrop-blur-md border border-white/20 transition-all opacity-0 group-hover:opacity-100"
          >
            <Camera size={15} />
            <span>Đổi ảnh bìa</span>
          </button>
        )}
      </div>

      <div className="px-6 pb-6 relative">
        <div className="flex flex-col lg:flex-row justify-between items-center lg:items-end gap-6">
          {/* Avatar & Tên */}
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 -mt-16 sm:-mt-14 relative z-10 text-center sm:text-left">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl border-4 border-[var(--bg-surface)] bg-[var(--bg-surface-2)] overflow-hidden flex items-center justify-center shrink-0 ring-1 ring-[var(--ink-1)]/15">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl font-extrabold text-[var(--primary)]">
                  {profile.name?.charAt(0)?.toUpperCase() || "U"}
                </span>
              )}
            </div>

            <div className="pb-1">
              <h1 className="text-2xl font-extrabold text-[var(--ink-1)] tracking-tight">
                {profile.name}
              </h1>
              <p className="text-[var(--ink-2)] text-sm font-medium mt-0.5">
                {subtitle}
              </p>
            </div>
          </div>

          {/* Thống kê & Nút Chia sẻ */}
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto justify-center lg:justify-end">
            <div className="grid grid-cols-3 gap-2.5 w-full sm:w-auto">
              <div className="px-4 py-2.5 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--ink-1)]/10 text-center">
                <div className="flex items-center justify-center gap-1 text-[var(--ink-1)] font-extrabold text-lg">
                  <FileText size={15} className="text-[var(--primary)]" />
                  <span>{profile.stats?.documents ?? 0}</span>
                </div>
                <p className="text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider mt-0.5">
                  Tài liệu
                </p>
              </div>

              <div className="px-4 py-2.5 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--ink-1)]/10 text-center">
                <div className="flex items-center justify-center gap-1 text-[var(--primary)] font-extrabold text-lg">
                  <Download size={15} />
                  <span>{profile.stats?.downloads ?? 0}</span>
                </div>
                <p className="text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider mt-0.5">
                  Lượt tải
                </p>
              </div>

              <div className="px-4 py-2.5 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--ink-1)]/10 text-center">
                <div className="flex items-center justify-center gap-1 text-[var(--ink-1)] font-extrabold text-lg">
                  <Users size={15} className="text-emerald-500" />
                  <span>{profile.stats?.groups ?? 0}</span>
                </div>
                <p className="text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider mt-0.5">
                  Nhóm học
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="flex items-center justify-center gap-2 px-5 py-3 bg-[var(--ink-1)] text-[var(--bg-surface)] hover:bg-[var(--primary)] hover:text-white text-xs font-bold rounded-xl border border-[var(--ink-1)]/20 transition-all active:scale-95 w-full sm:w-auto shrink-0"
            >
              {copied ? <Check size={15} /> : <LinkIcon size={15} />}
              <span>{copied ? "Đã sao chép link" : "Chia sẻ hồ sơ"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
