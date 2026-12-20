import React, { useState } from "react";
import { Badge, Button, Icons, Skeleton, UICard, UISectionHeader } from "@/components/lg";
import { ClassPrivacy } from "@shared/domain/enums";
import type { ClassItems } from "@features/home/types";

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
    <section>
      <UISectionHeader
        title="Khám phá cộng đồng"
        description="Các nhóm học tập mở phù hợp với bạn"
        action={
          <span className="text-ui-subhead tabular-nums text-ink-2">
            {suggestions.length} đề xuất
          </span>
        }
      />

      {isLoading ? (
        <UICard padded={false} className="divide-y divide-hairline">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center justify-between gap-4 p-card-ui">
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-1/2" />
              </div>
              <Skeleton className="h-7 w-24 rounded-pill" />
            </div>
          ))}
        </UICard>
      ) : (
        <UICard padded={false} className="divide-y divide-hairline overflow-hidden">
          {suggestions.map((item) => {
            const isPublic = item.privacy === ClassPrivacy.PUBLIC;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 px-card-ui py-3.5 transition-colors hover:bg-ink/[0.02] sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="truncate text-ui-headline text-ink">{item.name}</h4>
                    <span className="rounded-pill bg-surface-2 px-2 py-0.5 text-ui-caption tabular-nums text-ink-2">
                      {item.code}
                    </span>
                    <Badge tone={isPublic ? "success" : "warning"} dot={false}>
                      {isPublic ? "Cộng đồng" : "Nhóm kín"}
                    </Badge>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-ui-callout text-ink-2">
                    {item.description || "Nhóm học tập mở dành cho sinh viên cùng chuyên ngành."}
                  </p>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                  <span className="inline-flex items-center gap-1.5 text-ui-subhead tabular-nums text-ink-2">
                    <Icons.Users size={14} />
                    {item.member_count || 0} thành viên
                  </span>

                  <Button
                    type="button"
                    variant="secondary"
                    size="xs"
                    disabled={joiningId === item.id}
                    onClick={() => handleJoinClick(item.id, item.code)}
                  >
                    {joiningId === item.id ? (
                      "Đang gửi..."
                    ) : (
                      <>
                        <Icons.Plus size={14} />
                        Tham gia
                      </>
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </UICard>
      )}
    </section>
  );
};
