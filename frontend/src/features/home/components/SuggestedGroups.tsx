import React, { useState } from "react";
import { Loader2, Users, Plus, Globe, Lock } from "lucide-react";
import { ClassPrivacy } from "@shared/domain/enums";
import type { ClassItems } from "@features/home/types";
import { Skeleton } from "@shared/components/ui/Skeleton";

interface SuggestedGroupsProps {
  suggestions: ClassItems[];
  isLoading: boolean;
  onJoin: (id: number, code: string) => Promise<void>;
  onRefresh?: () => void;
}

export const SuggestedGroups: React.FC<SuggestedGroupsProps> = ({
  suggestions,
  isLoading,
  onJoin,
}) => {
  const [joiningId, setJoiningId] = useState<number | null>(null);

  const handleJoinClick = async (id: number, code: string) => {
    try {
      setJoiningId(id);
      await onJoin(id, code);
    } finally {
      setJoiningId(null);
    }
  };

  if (!isLoading && suggestions.length === 0) return null;

  return (
    <section className="space-y-3.5">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[16px] font-semibold text-[var(--ink-1)] tracking-[-0.015em]">
          Gợi ý tham gia
        </h2>
        {!isLoading ? (
          <span className="text-[12px] text-[var(--ink-3)] tabular-nums">
            {suggestions.length} nhóm
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <div className="surface-card divide-y divide-[var(--rule)] p-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="p-3.5 flex items-center justify-between gap-4">
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-72 max-w-full" />
              </div>
              <Skeleton className="h-8 w-24" />
            </div>
          ))}
        </div>
      ) : (
        <div className="surface-card divide-y divide-[var(--rule)] overflow-hidden">
          {suggestions.map((item) => {
            const isPublic = item.privacy === ClassPrivacy.PUBLIC;
            const memberCount = item.member_count;
            return (
              <div
                key={item.id}
                className="px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[var(--bg-surface-2)]/60 transition-colors"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-[14.5px] font-semibold text-[var(--ink-1)] truncate">
                      {item.name}
                    </h3>
                    <span className="font-mono text-[11px] font-medium px-1.5 py-0.5 rounded-[5px] bg-[var(--bg-surface-2)] border border-[var(--rule)] text-[var(--ink-2)]">
                      {item.code}
                    </span>
                  </div>
                  <p className="text-[13px] text-[var(--ink-2)] line-clamp-1">
                    {item.description ||
                      "Nhóm học tập mở dành cho sinh viên cùng chuyên ngành."}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <div className="flex items-center gap-3 text-[12px] text-[var(--ink-3)]">
                    {typeof memberCount === "number" && memberCount > 0 ? (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Users size={13} aria-hidden="true" />
                        {memberCount}
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-1">
                      {isPublic ? (
                        <Globe size={13} aria-hidden="true" />
                      ) : (
                        <Lock size={13} aria-hidden="true" />
                      )}
                      {isPublic ? "Công khai" : "Riêng tư"}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleJoinClick(item.id, item.code)}
                    disabled={joiningId === item.id}
                    className="btn-ui btn-ui-secondary btn-ui-sm min-w-[100px]"
                  >
                    {joiningId === item.id ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <>
                        <Plus size={14} strokeWidth={1.75} aria-hidden="true" />
                        <span>Tham gia</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
