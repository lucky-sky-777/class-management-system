import React, { useState } from "react";
import * as Icons from "@/components/lg/icons";
import { ClassPrivacy } from "@shared/domain/enums";
import { Badge, Button, Card, LoadingState } from "@shared/components/ui";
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
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-ink">
            Khám phá nhóm học gợi ý
          </h2>
          <p className="mt-0.5 text-xs text-ink-3">
            Các lớp phù hợp với chuyên ngành và chủ đề quan tâm của bạn.
          </p>
        </div>
        {!isLoading && (
          <span className="shrink-0 text-xs tabular-nums text-ink-3">
            {suggestions.length} đề xuất
          </span>
        )}
      </div>

      {isLoading ? (
        <Card>
          <LoadingState size="sm" label="Đang tải nhóm gợi ý…" />
        </Card>
      ) : (
        <Card className="divide-y divide-hairline">
          {suggestions.map((item) => {
            const isPublic = item.privacy === ClassPrivacy.PUBLIC;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 px-4 py-3.5 transition-colors duration-fast hover:bg-surface-2/50 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-sm font-semibold text-ink">
                      {item.name}
                    </h3>
                    <span className="rounded-md border border-hairline bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-ink-2">
                      #{item.code}
                    </span>
                    <Badge variant={isPublic ? "success" : "warning"}>
                      {isPublic ? "Công khai" : "Riêng tư"}
                    </Badge>
                  </div>
                  <p className="line-clamp-1 text-xs text-ink-2">
                    {item.description ||
                      "Nhóm học tập mở dành cho sinh viên cùng chuyên ngành."}
                  </p>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs tabular-nums text-ink-3">
                    <Icons.Users size={14} />
                    {item.member_count || 0} thành viên
                  </span>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleJoinClick(item.id, item.code)}
                    isLoading={joiningId === item.id}
                    loadingText="Đang gửi…"
                    leftIcon={<Icons.Plus size={14} />}
                  >
                    Tham gia
                  </Button>
                </div>
              </div>
            );
          })}
        </Card>
      )}
    </section>
  );
};
