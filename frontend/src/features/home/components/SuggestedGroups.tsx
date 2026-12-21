import React, { useState } from "react";
import { Users, Globe, Lock, Plus, Loader2 } from "lucide-react";
import { ClassPrivacy } from "@shared/domain/enums";
import type { ClassItems } from "@features/home/types";
import { Button } from "@shared/components/ui/Button";
import { Badge } from "@shared/components/ui/Badge";

interface SuggestedGroupsProps {
  suggestions: ClassItems[];
  isLoading: boolean;
  onJoin: (id: number, code: string) => Promise<void>;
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
    <section aria-labelledby="suggested-classes-heading" className="space-y-3.5">
      <div className="flex items-baseline justify-between">
        <h2
          id="suggested-classes-heading"
          className="text-[17px] font-semibold text-[var(--ink-1)] tracking-[-0.015em]"
        >
          Nhóm học đề xuất
        </h2>
        <span className="text-[12px] text-[var(--ink-3)] tabular-nums">
          {suggestions.length} gợi ý
        </span>
      </div>

      {isLoading ? (
        <div className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-2xl p-5 space-y-3">
          <div className="skeleton h-5 w-1/2 rounded-md" />
          <div className="skeleton h-5 w-2/3 rounded-md" />
        </div>
      ) : (
        <div className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-2xl divide-y divide-[var(--rule)] overflow-hidden">
          {suggestions.map((item) => {
            const isPublic = item.privacy === ClassPrivacy.PUBLIC;
            return (
              <div
                key={item.id}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[var(--bg-surface-2)]/50 transition-colors"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-[14px] font-semibold text-[var(--ink-1)] truncate">
                      {item.name}
                    </h3>
                    <span className="font-mono text-[11px] text-[var(--ink-3)]">
                      {item.code}
                    </span>
                  </div>
                  <p className="text-[13px] text-[var(--ink-2)] line-clamp-1">
                    {item.description || "Nhóm học tập chia sẻ tài liệu."}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <div className="flex items-center gap-2.5 text-[12px] text-[var(--ink-3)]">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Users size={13} aria-hidden="true" />
                      {item.member_count ?? 0}
                    </span>
                    <Badge tone="neutral">
                      {isPublic ? (
                        <Globe size={11} aria-hidden="true" />
                      ) : (
                        <Lock size={11} aria-hidden="true" />
                      )}
                      <span>{isPublic ? "Công khai" : "Riêng tư"}</span>
                    </Badge>
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={joiningId === item.id}
                    onClick={() => handleJoinClick(item.id, item.code)}
                  >
                    {joiningId === item.id ? (
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <>
                        <Plus size={14} aria-hidden="true" />
                        <span>Tham gia</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
