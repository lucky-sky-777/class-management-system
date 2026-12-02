import React, { useState } from "react";
import { FileText, Image as ImageIcon, Loader2, RefreshCw, Sparkles, Users } from "lucide-react";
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
    onRefresh,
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
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-[var(--ink-1)]">Gợi ý cho bạn</h2>
                {onRefresh && (
                    <button
                        type="button"
                        onClick={onRefresh}
                        disabled={isLoading}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--primary)] px-2.5 py-1.5 rounded-[var(--r-md)] hover:bg-[var(--bg-surface-2)] transition-colors disabled:opacity-50"
                    >
                        <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
                        <span>Làm mới</span>
                    </button>
                )}
            </div>

            <div className="flex flex-col gap-3">
                {isLoading && (
                    <div className="py-8 flex justify-center items-center">
                        <Loader2 className="animate-spin text-[var(--ink-3)]" size={24} />
                    </div>
                )}

                {!isLoading && suggestions.length === 0 && (
                    <div className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] py-8 px-4 text-center space-y-2">
                        <Sparkles size={22} className="mx-auto text-[var(--ink-3)]" />
                        <p className="text-sm font-medium text-[var(--ink-2)]">
                            Hiện chưa có lớp học gợi ý mới dành cho bạn.
                        </p>
                    </div>
                )}

                {!isLoading &&
                    suggestions.map((item) => (
                        <div
                            key={item.id}
                            className="bg-[var(--bg-surface)] border border-[var(--rule)] p-4 rounded-[var(--r-xl)] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-[var(--shadow-sm)] transition-all hover:shadow-[var(--shadow-md)]"
                        >
                            <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0 w-full">
                                {item.avatar_url ? (
                                    <img
                                        src={item.avatar_url}
                                        alt={item.name}
                                        className="w-12 h-12 sm:w-14 sm:h-14 rounded-[var(--r-md)] object-cover border border-[var(--rule)] shrink-0"
                                    />
                                ) : (
                                    <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[var(--ink-1)] rounded-[var(--r-md)] flex items-center justify-center text-[var(--bg-surface)] shrink-0">
                                        <ImageIcon size={24} />
                                    </div>
                                )}

                                <div className="flex flex-col flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h4 className="font-bold text-sm text-[var(--ink-1)] truncate">
                                            {item.name}
                                        </h4>
                                        <span
                                            className={`shrink-0 whitespace-nowrap px-2 py-0.5 border text-[10px] font-bold rounded-[var(--r-xs)] ${
                                                item.privacy === ClassPrivacy.PUBLIC
                                                    ? "bg-[var(--green-fill)] text-[var(--green-text)] border-[var(--green-border)]"
                                                    : "bg-[var(--amber-fill)] text-[var(--amber-text)] border-[var(--amber-border)]"
                                            }`}
                                        >
                                            {item.privacy === ClassPrivacy.PUBLIC ? "CÔNG KHAI" : "RIÊNG TƯ"}
                                        </span>
                                        {typeof item.match_percent === "number" && item.match_percent > 0 && (
                                            <span className="shrink-0 px-2 py-0.5 text-[10px] font-bold rounded-full bg-[var(--violet-fill)] text-[var(--violet-text)] border border-[var(--violet-border)]">
                                                {item.match_percent}% phù hợp
                                            </span>
                                        )}
                                    </div>

                                    {item.description && (
                                        <p className="text-xs text-[var(--ink-2)] mt-0.5 sm:mt-1 truncate">
                                            {item.description}
                                        </p>
                                    )}

                                    {Array.isArray(item.reasons) && item.reasons.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 mt-2">
                                            {item.reasons.slice(0, 2).map((reason, idx) => (
                                                <span
                                                    key={idx}
                                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                                                        idx === 0 && (item.friend_count ?? 0) > 0
                                                            ? "bg-[var(--primary-fill)] text-[var(--primary-text)] border-[var(--primary-border)]"
                                                            : "bg-[var(--bg-surface-2)] text-[var(--ink-2)] border-[var(--rule)]"
                                                    }`}
                                                >
                                                    {reason}
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    <div className="flex items-center gap-3 mt-2 text-[11px] text-[var(--ink-3)] font-medium">
                                        <span className="inline-flex items-center gap-1">
                                            <Users size={12} />
                                            {item.member_count || 0} thành viên
                                        </span>
                                        {typeof item.document_count === "number" && (
                                            <span className="inline-flex items-center gap-1">
                                                <FileText size={12} />
                                                {item.document_count} tài liệu
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => handleJoinClick(item.id, item.code)}
                                disabled={joiningId === item.id}
                                className="w-full sm:w-auto shrink-0 flex items-center justify-center min-w-[96px] text-[var(--sky)] border border-[var(--sky)] rounded-[var(--r-md)] px-4 py-2 sm:py-1.5 text-xs font-bold hover:bg-[var(--sky-fill)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {joiningId === item.id ? (
                                    <Loader2 size={16} className="animate-spin text-[var(--sky)]" />
                                ) : item.privacy === ClassPrivacy.PRIVATE ? (
                                    "XIN VÀO LỚP"
                                ) : (
                                    "THAM GIA"
                                )}
                            </button>
                        </div>
                    ))}
            </div>
        </section>
    );
};
