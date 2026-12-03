import React, { useState } from "react";
import { Loader2, Users, Plus, Globe, Lock, Compass } from "lucide-react";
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
      <div className="flex items-end justify-between border-b-2 border-[var(--ink-1)] pb-3 mb-5">
        <div className="flex items-center gap-2.5">
          <Compass size={20} className="text-[var(--primary)]" />
          <h2 className="text-lg font-extrabold text-[var(--ink-1)] tracking-tight">
            Khám phá cộng đồng
          </h2>
        </div>
        <span className="font-mono text-xs font-bold text-[var(--ink-3)]">
          {String(suggestions.length).padStart(2, "0")} đề xuất
        </span>
      </div>

      {isLoading ? (
        <div className="py-10 flex justify-center">
          <Loader2 className="animate-spin text-[var(--ink-2)]" size={24} />
        </div>
      ) : (
        <div className="bg-[var(--bg-surface)] border-2 border-[var(--ink-1)]/15 rounded-2xl divide-y-2 divide-[var(--ink-1)]/10 overflow-hidden">
          {suggestions.map((item, idx) => {
            const isPublic = item.privacy === ClassPrivacy.PUBLIC;
            return (
              <div
                key={item.id}
                className="group p-4 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[var(--bg-surface-2)]/70 transition-colors"
              >
                {/* Cột trái */}
                <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                  <span className="font-mono text-sm font-extrabold text-[var(--ink-3)] group-hover:text-[var(--primary)] transition-colors pt-0.5 sm:pt-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h4 className="font-extrabold text-base text-[var(--ink-1)] truncate">
                        {item.name}
                      </h4>
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[var(--bg-surface-2)] border border-[var(--rule-md)] text-[var(--ink-2)]">
                        #{item.code}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ink-2)] line-clamp-1 mt-1">
                      {item.description || "Nhóm học tập mở dành cho sinh viên cùng chuyên ngành."}
                    </p>
                  </div>
                </div>

                {/* Cột phải */}
                <div className="flex items-center justify-between sm:justify-end gap-4 pl-8 sm:pl-0 shrink-0">
                  <div className="flex items-center gap-3 text-xs font-medium text-[var(--ink-2)]">
                    <span className="inline-flex items-center gap-1">
                      <Users size={13} />
                      {item.member_count || 0} thành viên
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {isPublic ? <Globe size={13} /> : <Lock size={13} />}
                      {isPublic ? "Công khai" : "Riêng tư"}
                    </span>
                  </div>

                  <button
                    onClick={() => handleJoinClick(item.id, item.code)}
                    disabled={joiningId === item.id}
                    className="inline-flex items-center justify-center gap-1.5 min-w-[115px] px-4 py-2 rounded-xl border-2 border-[var(--ink-1)] bg-[var(--bg-surface)] hover:bg-[var(--ink-1)] text-[var(--ink-1)] hover:text-[var(--bg-surface)] text-xs font-bold transition-all active:translate-y-0.5 disabled:opacity-50"
                  >
                    {joiningId === item.id ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <>
                        <Plus size={14} /> Tham gia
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
