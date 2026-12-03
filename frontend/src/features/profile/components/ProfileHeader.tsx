import React from "react";
import { Link as LinkIcon } from "lucide-react";
import type { UserProfile } from "@/features/profile/types";
import { Avatar } from "@shared/components/ui/Avatar";
import { Button } from "@shared/components/Button";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

export const ProfileHeader: React.FC<{ profile: UserProfile }> = ({
  profile,
}) => {
  const showToast = useToastStore((state) => state.showToast);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Đã sao chép liên kết hồ sơ!", ToastType.SUCCESS);
    } catch {
      showToast("Không thể sao chép liên kết.", ToastType.ERROR);
    }
  };

  return (
    <div className="card overflow-hidden">
      {/* Subtle Academic Cover Strip */}
      <div
        className="h-28 sm:h-36 bg-[var(--bg-surface-2)] border-b border-[var(--rule)] relative"
        aria-hidden="true"
      >
        <div className="h-1.5 w-full bg-[var(--primary)]" />
      </div>

      <div className="px-5 sm:px-6 pb-6">
        <div className="flex flex-col md:flex-row justify-between items-center md:items-end gap-5">
          {/* Avatar + Identity */}
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 -mt-12 sm:-mt-14 relative z-10 min-w-0">
            <div className="rounded-full p-1 bg-[var(--bg-surface)] border border-[var(--rule)] shadow-[var(--shadow-sm)] shrink-0">
              <Avatar
                src={profile.avatarUrl}
                name={profile.name}
                size="2xl"
              />
            </div>
            <div className="text-center sm:text-left pb-1 min-w-0">
              <h1 className="text-xl sm:text-2xl font-serif font-semibold text-[var(--ink-1)] truncate">
                {profile.name}
              </h1>
              <p className="text-sm text-[var(--ink-2)] truncate mt-0.5">
                {profile.title}
              </p>
            </div>
          </div>

          {/* Stats + Share */}
          <div className="flex flex-col sm:flex-row items-center gap-5 w-full md:w-auto justify-between md:justify-end">
            <div className="flex items-center gap-6 text-center">
              <div>
                <p className="text-lg font-serif font-semibold text-[var(--ink-1)] tabular-nums">
                  {profile.stats.documents}
                </p>
                <p className="text-xs font-medium text-[var(--ink-3)]">
                  Tài liệu
                </p>
              </div>
              <div className="h-7 w-px bg-[var(--rule)]" aria-hidden="true" />
              <div>
                <p className="text-lg font-serif font-semibold text-[var(--primary-text)] tabular-nums">
                  {profile.stats.downloads}
                </p>
                <p className="text-xs font-medium text-[var(--ink-3)]">
                  Lượt tải
                </p>
              </div>
              <div className="h-7 w-px bg-[var(--rule)]" aria-hidden="true" />
              <div>
                <p className="text-lg font-serif font-semibold text-[var(--ink-1)] tabular-nums">
                  {profile.stats.groups}
                </p>
                <p className="text-xs font-medium text-[var(--ink-3)]">
                  Nhóm học
                </p>
              </div>
            </div>

            <Button
              variant="secondary"
              size="md"
              onClick={handleShare}
              leftIcon={<LinkIcon size={15} />}
              className="w-full sm:w-auto"
            >
              Chia sẻ hồ sơ
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
