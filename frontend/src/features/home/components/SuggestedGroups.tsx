import React, { useState } from "react";
import { Icons } from "@shared/components/icons";
import { ClassPrivacy } from "@shared/domain/enums";
import {
  Badge,
  Button,
  Card,
  LoadingState,
  SectionHeader,
} from "@shared/components/ui";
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
      <SectionHeader
        title="Khám phá cộng đồng"
        description="Các nhóm học tập gợi ý theo trường và chuyên ngành của bạn."
        action={
          !isLoading ? (
            <span className="text-xs font-medium tabular-nums text-ink-2">
              {suggestions.length} đề xuất
            </span>
          ) : undefined
        }
      />

      {isLoading ? (
        <Card>
          <LoadingState size="sm" label="Đang tải nhóm gợi ý…" />
        </Card>
      ) : (
        <Card className="divide-y divide-hairline overflow-hidden">
          {suggestions.map((item) => {
            const isPublic = item.privacy === ClassPrivacy.PUBLIC;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 px-5 py-4 transition-colors hover:bg-canvas-subtle sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-sm font-semibold text-ink">
                      {item.name}
                    </h3>
                    <span className="rounded border border-hairline bg-canvas-subtle px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-ink-2">
                      #{item.code}
                    </span>
                    <Badge variant={isPublic ? "success" : "warning"}>
                      {isPublic ? "Công khai" : "Riêng tư"}
                    </Badge>
                  </div>
                  <p className="line-clamp-1 text-sm text-ink-2">
                    {item.description ||
                      "Nhóm học tập mở dành cho sinh viên cùng chuyên ngành."}
                  </p>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs tabular-nums text-ink-2">
                    <Icons.Users size={14} className="text-ink-3" />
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
