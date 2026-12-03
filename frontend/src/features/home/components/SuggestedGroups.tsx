import React, { useState } from "react";
import { BookOpen, Users } from "lucide-react";
import { ClassPrivacy } from "@shared/domain/enums";
import type { ClassItems } from "@features/home/types";
import { Button } from "@shared/components/Button";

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

  return (
    <section>
      <h2 className="text-lg font-serif font-semibold text-[var(--ink-1)] mb-4">
        Gợi ý cho bạn
      </h2>

      <div className="flex flex-col gap-3">
        {isLoading && (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="skeleton h-20 w-full rounded-[var(--r-xl)]" />
            ))}
          </div>
        )}

        {!isLoading && suggestions.length === 0 && (
          <p className="text-sm text-[var(--ink-3)] py-4">
            Hiện chưa có nhóm học gợi ý.
          </p>
        )}

        {!isLoading &&
          suggestions.map((item) => {
            const isPublic = item.privacy === ClassPrivacy.PUBLIC;
            return (
              <div
                key={item.id}
                className="bg-[var(--bg-surface)] border border-[var(--rule)] p-4 rounded-[var(--r-xl)] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-[var(--shadow-xs)] hover:border-[var(--rule-md)] transition-colors"
              >
                <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0 w-full">
                  <div
                    className="w-11 h-11 bg-[var(--primary-fill)] border border-[var(--primary-border)] rounded-[var(--r-lg)] flex items-center justify-center text-[var(--primary-text)] shrink-0"
                    aria-hidden="true"
                  >
                    <BookOpen size={20} />
                  </div>

                  <div className="flex flex-col flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-sans font-semibold text-sm text-[var(--ink-1)] truncate">
                        {item.name}
                      </h3>
                      <span
                        className={`pill text-[11px] py-0.5 px-2 ${
                          isPublic ? "pill-green" : "pill-amber"
                        }`}
                      >
                        {isPublic ? "Công khai" : "Riêng tư"}
                      </span>
                    </div>

                    {item.description && (
                      <p className="text-xs text-[var(--ink-2)] mt-1 truncate">
                        {item.description}
                      </p>
                    )}

                    <div className="flex items-center gap-1.5 mt-1.5 text-xs text-[var(--ink-3)] tabular-nums">
                      <Users size={12} aria-hidden="true" />
                      <span>{item.member_count || 0} thành viên</span>
                    </div>
                  </div>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleJoinClick(item.id, item.code)}
                  isLoading={joiningId === item.id}
                  className="w-full sm:w-auto shrink-0 border-[var(--primary-border)] text-[var(--primary-text)] hover:bg-[var(--primary-fill)]"
                >
                  Tham gia
                </Button>
              </div>
            );
          })}
      </div>
    </section>
  );
};
