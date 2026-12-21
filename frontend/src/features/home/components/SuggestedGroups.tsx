import React, { useState } from "react";
import { Icons } from "@/components/lg";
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
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-ui-title-3 text-ink">Khám phá cộng đồng</h2>
          <p className="text-ui-callout text-ink-2">
            Các lớp học phù hợp với chuyên ngành và chủ đề quan tâm của bạn.
          </p>
        </div>
        {!isLoading && (
          <span className="shrink-0 text-ui-subhead tabular-nums text-ink-2">
            {suggestions.length} đề xuất
          </span>
        )}
      </div>

      <div className="overflow-hidden rounded-ui-card border border-hairline bg-surface">
        {isLoading ? (
          <LoadingState size="sm" label="Đang tải nhóm gợi ý…" />
        ) : (
          <div className="lg-table__scroll">
            <table className="lg-table">
              <thead>
                <tr>
                  <th scope="col">Lớp học</th>
                  <th scope="col" className="hidden sm:table-cell">
                    Mã lớp
                  </th>
                  <th scope="col" className="hidden md:table-cell">
                    Chế độ
                  </th>
                  <th scope="col" data-align="end" className="hidden sm:table-cell">
                    Thành viên
                  </th>
                  <th scope="col" data-align="end">
                    <span className="sr-only">Thao tác</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {suggestions.map((item) => {
                  const isPublic = item.privacy === ClassPrivacy.PUBLIC;
                  return (
                    <tr key={item.id}>
                      <td className="max-w-md py-3 whitespace-normal">
                        <p className="text-ui-headline text-ink">{item.name}</p>
                        <p className="mt-0.5 line-clamp-1 text-ui-caption text-ink-2">
                          {item.description ||
                            "Nhóm học tập mở dành cho sinh viên cùng chuyên ngành."}
                        </p>
                      </td>
                      <td className="hidden font-mono text-ui-caption tabular-nums text-ink-2 sm:table-cell">
                        #{item.code}
                      </td>
                      <td className="hidden md:table-cell">
                        <Badge variant={isPublic ? "success" : "warning"}>
                          {isPublic ? "Công khai" : "Riêng tư"}
                        </Badge>
                      </td>
                      <td
                        data-align="end"
                        className="hidden tabular-nums text-ui-callout text-ink-2 sm:table-cell"
                      >
                        {item.member_count || 0}
                      </td>
                      <td data-align="end">
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => handleJoinClick(item.id, item.code)}
                          isLoading={joiningId === item.id}
                          loadingText="Đang gửi…"
                          leftIcon={<Icons.Plus size={13} />}
                        >
                          Tham gia
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
