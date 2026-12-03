// src/features/profile/components/ProfileInfo.tsx
import React from "react";
import {
  Edit2,
  User,
  Calendar,
  Phone,
  Briefcase,
  Film,
  Code,
  PenTool,
  Trophy,
  Link as LinkIcon,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import type { UserProfile } from "@/features/profile/types";

export const ProfileInfo: React.FC<{ profile: UserProfile }> = ({
  profile,
}) => {
  const getHobbyIcon = (hobby: string) => {
    switch (hobby) {
      case "Xem phim":
        return <Film size={13} className="text-rose-500" />;
      case "Code":
        return <Code size={13} className="text-sky-500" />;
      case "Thiết kế":
        return <PenTool size={13} className="text-purple-500" />;
      case "Bóng đá":
        return <Trophy size={13} className="text-amber-500" />;
      default:
        return <Sparkles size={13} className="text-[var(--primary)]" />;
    }
  };

  return (
    <div className="bg-[var(--bg-surface)] rounded-3xl border border-[var(--ink-1)]/15 p-5 sm:p-6 h-fit space-y-6">
      {/* Tiêu đề cột */}
      <div className="flex justify-between items-center pb-4 border-b border-[var(--ink-1)]/10">
        <div>
          <h2 className="text-base font-extrabold text-[var(--ink-1)] tracking-tight">
            Giới thiệu bản thân
          </h2>
          <p className="text-xs text-[var(--ink-3)] mt-0.5">
            Thông tin cá nhân và liên hệ
          </p>
        </div>
        <button
          type="button"
          title="Chỉnh sửa hồ sơ"
          className="p-2 rounded-xl text-[var(--ink-2)] hover:text-[var(--primary)] bg-[var(--bg-surface-2)] hover:bg-[var(--primary)]/10 border border-[var(--ink-1)]/15 transition-all active:scale-95"
        >
          <Edit2 size={15} />
        </button>
      </div>

      {/* Thông tin cơ bản */}
      <div className="space-y-3">
        <h3 className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
          Thông tin cơ bản
        </h3>
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--bg-surface-2)]/60 border border-[var(--ink-1)]/10">
            <div className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--ink-1)]/10 flex items-center justify-center text-[var(--primary)] shrink-0">
              <User size={15} />
            </div>
            <div>
              <p className="text-[10px] font-semibold text-[var(--ink-3)]">
                Giới tính
              </p>
              <p className="font-bold text-[var(--ink-1)] mt-0.5">
                {profile.personalInfo.gender || "Chưa cập nhật"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--bg-surface-2)]/60 border border-[var(--ink-1)]/10">
            <div className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--ink-1)]/10 flex items-center justify-center text-emerald-500 shrink-0">
              <Calendar size={15} />
            </div>
            <div>
              <p className="text-[10px] font-semibold text-[var(--ink-3)]">
                Ngày sinh
              </p>
              <p className="font-bold text-[var(--ink-1)] mt-0.5">
                {profile.personalInfo.dob || "Chưa cập nhật"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--bg-surface-2)]/60 border border-[var(--ink-1)]/10">
            <div className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--ink-1)]/10 flex items-center justify-center text-amber-500 shrink-0">
              <Phone size={15} />
            </div>
            <div>
              <p className="text-[10px] font-semibold text-[var(--ink-3)]">
                Số điện thoại
              </p>
              <p className="font-bold text-[var(--ink-1)] mt-0.5">
                {profile.personalInfo.phone || "Chưa cập nhật"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--bg-surface-2)]/60 border border-[var(--ink-1)]/10">
            <div className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--ink-1)]/10 flex items-center justify-center text-purple-500 shrink-0">
              <Briefcase size={15} />
            </div>
            <div>
              <p className="text-[10px] font-semibold text-[var(--ink-3)]">
                Nghề nghiệp / Chuyên ngành
              </p>
              <p className="font-bold text-[var(--ink-1)] mt-0.5">
                {profile.profession || "Chưa cập nhật"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sở thích dạng Pill Tags */}
      {profile.hobbies?.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-[var(--ink-1)]/10">
          <h3 className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
            Sở thích
          </h3>
          <div className="flex flex-wrap gap-2">
            {profile.hobbies.map((hobby, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--ink-1)]/15 text-xs font-bold text-[var(--ink-1)]"
              >
                {getHobbyIcon(hobby)}
                <span>{hobby}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Liên kết */}
      {profile.links?.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-[var(--ink-1)]/10">
          <h3 className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
            Liên kết mạng xã hội
          </h3>
          <div className="flex flex-col gap-2">
            {profile.links.map((link, index) => (
              <a
                key={index}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[var(--bg-surface-2)]/60 hover:bg-[var(--primary)]/10 border border-[var(--ink-1)]/10 hover:border-[var(--primary)]/40 text-xs font-bold text-[var(--ink-1)] hover:text-[var(--primary)] transition-all"
              >
                <span className="flex items-center gap-2.5 truncate">
                  <LinkIcon
                    size={14}
                    className="text-[var(--ink-3)] group-hover:text-[var(--primary)] shrink-0"
                  />
                  <span className="truncate">{link.label}</span>
                </span>
                <ExternalLink
                  size={13}
                  className="opacity-60 group-hover:opacity-100 shrink-0"
                />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
