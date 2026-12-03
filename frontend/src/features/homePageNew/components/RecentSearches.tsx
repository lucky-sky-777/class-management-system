import React from "react";
import { Clock } from "lucide-react";

interface RecentSearchesProps {
  searches: string[];
  onTagClick: (term: string) => void;
}

export const RecentSearches: React.FC<RecentSearchesProps> = ({
  searches,
  onTagClick,
}) => {
  if (!searches || searches.length === 0) return null;

  return (
    <div className="max-w-[900px] mx-auto">
      <h2 className="text-xs font-sans font-semibold text-[var(--ink-3)] uppercase tracking-wider mb-3">
        Tìm kiếm gần đây
      </h2>
      <div className="flex flex-wrap gap-2">
        {searches.map((term, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onTagClick(term)}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[var(--rule)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-2)] hover:border-[var(--rule-md)] text-sm text-[var(--ink-2)] hover:text-[var(--ink-1)] transition-colors active:scale-[0.98]"
          >
            <Clock
              size={14}
              className="text-[var(--ink-3)] shrink-0"
              aria-hidden="true"
            />
            <span className="truncate max-w-[200px]">{term}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
