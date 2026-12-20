import React, { useState } from "react";
import { Users, Plus, Globe, Lock, Compass } from "lucide-react";
import { ClassPrivacy } from "@shared/domain/enums";
import { Badge, Button, LoadingState } from "@shared/components/ui";
import type { ClassItems } from "@features/home/types";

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
    <section aria-labelledby="suggested-classes-heading">
      <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[var(--rule)] mb-5">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-[var(--r-md)] bg-[var(--bg-surface-2)] text-[var(--ink-2)] border border-[var(--rule)] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Compass size={17} />
          </div>
          <h2
            id="suggested-classes-heading"
            className="text-lg font-bold text-[var(--ink-1)] tracking-tight"
          >
            Khám phá cộng đồng
          </h2>
        </div>
        {!isLoading && (
          <span className="text-xs font-medium text-[var(--ink-3)] tabular-nums shrink-0">
            {suggestions.length} đề xuất
          </span>
        )}
      </div>

      {isLoading ? (
        <LoadingState size="sm" label="Đang tải nhóm gợi ý…" />
      ) : (
        <div className="rounded-[var(--r-xl)] border border-[var(--rule)] bg-[var(--bg-surface)] divide-y divide-[var(--rule)] overflow-hidden">
          {suggestions.map((item) => {
            const isPublic = item.privacy === ClassPrivacy.PUBLIC;
            return (
              <div
                key={item.id}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[var(--bg-surface-2)]/60 transition-[background-color] duration-140"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-[15px] text-[var(--ink-1)] truncate">
                      {item.name}
                    </h3>
                    <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded-[var(--r-xs)] bg-[var(--bg-surface-2)] border border-[var(--rule)] text-[var(--ink-2)] tabular-nums">
                      #{item.code}
                    </span>
                    <Badge variant={isPublic ? "success" : "warning"}>
                      {isPublic ? (
                        <Globe size={11} aria-hidden="true" />
                      ) : (
                        <Lock size={11} aria-hidden="true" />
                      )}
                      {isPublic ? "Công khai" : "Riêng tư"}
                    </Badge>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--ink-2)] line-clamp-1">
                    {item.description ||
                      "Nhóm học tập mở dành cho sinh viên cùng chuyên ngành."}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-3)] tabular-nums whitespace-nowrap">
                    <Users size={14} aria-hidden="true" />
                    {item.member_count || 0} thành viên
                  </span>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleJoinClick(item.id, item.code)}
                    isLoading={joiningId === item.id}
                    loadingText="Đang gửi…"
                    leftIcon={<Plus size={14} aria-hidden="true" />}
                  >
                    Tham gia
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
