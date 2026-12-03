import React from "react";
import {
  User,
  Calendar,
  Phone,
  Briefcase,
  Film,
  Code,
  PenTool,
  Trophy,
  Link as LinkIcon,
} from "lucide-react";
import type { UserProfile } from "@/features/profile/types";

export const ProfileInfo: React.FC<{ profile: UserProfile }> = ({
  profile,
}) => {
  const getHobbyIcon = (hobby: string) => {
    switch (hobby) {
      case "Xem phim":
        return <Film size={14} className="text-[var(--ink-3)] shrink-0" />;
      case "Code":
        return <Code size={14} className="text-[var(--ink-3)] shrink-0" />;
      case "Thiết kế":
        return <PenTool size={14} className="text-[var(--ink-3)] shrink-0" />;
      case "Bóng đá":
        return <Trophy size={14} className="text-[var(--ink-3)] shrink-0" />;
      default:
        return (
          <span
            className="w-1.5 h-1.5 bg-[var(--ink-3)] rounded-full shrink-0"
            aria-hidden="true"
          />
        );
    }
  };

  return (
    <div className="card p-5 h-fit space-y-5">
      <div className="pb-3 border-b border-[var(--rule)]">
        <h2 className="text-base font-serif font-semibold text-[var(--ink-1)]">
          Thông tin cá nhân
        </h2>
      </div>

      <div className="flex flex-col gap-5 text-sm">
        <div className="flex flex-col gap-2.5 text-[var(--ink-2)]">
          <div className="flex items-center gap-3 min-w-0">
            <User size={15} className="text-[var(--ink-3)] shrink-0" aria-hidden="true" />
            <span className="truncate">{profile.personalInfo.gender || "—"}</span>
          </div>
          <div className="flex items-center gap-3 min-w-0">
            <Calendar size={15} className="text-[var(--ink-3)] shrink-0" aria-hidden="true" />
            <span className="tabular-nums truncate">
              {profile.personalInfo.dob || "—"}
            </span>
          </div>
          <div className="flex items-center gap-3 min-w-0">
            <Phone size={15} className="text-[var(--ink-3)] shrink-0" aria-hidden="true" />
            <span className="tabular-nums truncate">
              {profile.personalInfo.phone || "—"}
            </span>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-wider mb-2.5">
            Nghề nghiệp
          </h3>
          <div className="flex items-center gap-3 text-[var(--ink-2)] min-w-0">
            <Briefcase size={15} className="text-[var(--ink-3)] shrink-0" aria-hidden="true" />
            <span className="truncate">{profile.profession || "—"}</span>
          </div>
        </div>

        {profile.hobbies.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-wider mb-2.5">
              Sở thích
            </h3>
            <div className="flex flex-wrap gap-2">
              {profile.hobbies.map((hobby, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--bg-surface-2)] border border-[var(--rule)] text-xs font-medium text-[var(--ink-2)]"
                >
                  {getHobbyIcon(hobby)}
                  <span>{hobby}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {profile.links.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-wider mb-2.5">
              Liên kết
            </h3>
            <div className="flex flex-col gap-2">
              {profile.links.map((link, index) => (
                <a
                  key={index}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2.5 text-[var(--primary-text)] hover:underline min-w-0"
                >
                  <LinkIcon size={14} className="shrink-0" aria-hidden="true" />
                  <span className="truncate">{link.label}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
