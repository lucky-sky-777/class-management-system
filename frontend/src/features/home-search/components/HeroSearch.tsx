import React, { useState } from "react";
import { Search, X, MessageSquareText } from "lucide-react";
import type { SearchHistoryItem } from "@features/home-search/types";

interface HeroSearchProps {
  onSearch: (term: string) => void;
  currentQuery: string;
  selectedExt: string;
  onSelectExt: (ext: string) => void;
  onOpenAI: () => void;
  recentSearches?: SearchHistoryItem[];
  onDeleteHistory?: (id: number) => void;
  onClearHistory?: () => void;
}

const FILE_FILTERS = [
  { id: "all", label: "Tất cả" },
  { id: "pdf", label: "PDF" },
  { id: "doc", label: "Word" },
  { id: "ppt", label: "Slide" },
  { id: "xls", label: "Excel" },
];

export const HeroSearch: React.FC<HeroSearchProps> = ({
  onSearch,
  currentQuery,
  recentSearches = [],
  selectedExt,
  onSelectExt,
  onOpenAI,
  onDeleteHistory,
  onClearHistory,
}) => {
  const [inputValue, setInputValue] = useState(currentQuery);
  const [prevQuery, setPrevQuery] = useState(currentQuery);

  if (currentQuery !== prevQuery) {
    setInputValue(currentQuery);
    setPrevQuery(currentQuery);
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(inputValue.trim());
  };

  const handleClear = () => {
    setInputValue("");
    onSearch("");
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-semibold text-[var(--ink-1)] tracking-[-0.025em] leading-tight">
            Khám phá học liệu
          </h1>
          <p className="text-[13.5px] text-[var(--ink-2)] mt-1">
            Tìm kiếm giáo trình, slide bài giảng và đề thi từ các nhóm học của bạn.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAI}
          className="btn-ui btn-ui-secondary self-start sm:self-auto"
        >
          <MessageSquareText size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>Hỏi trợ lý AI</span>
        </button>
      </div>

      {/* Unified search input */}
      <form onSubmit={handleSubmit} role="search" className="relative">
        <Search
          size={17}
          strokeWidth={1.75}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-3)] pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          name="q"
          aria-label="Tìm kiếm tài liệu"
          autoComplete="off"
          value={inputValue}
          onChange={(e) => {
            const val = e.target.value;
            setInputValue(val);
            if (val === "") onSearch("");
          }}
          placeholder="Tìm theo tên tài liệu, môn học…"
          className="w-full h-11 pl-10 pr-24 rounded-[12px] bg-[var(--bg-surface)] border border-[var(--rule-md)] text-[14px] text-[var(--ink-1)] placeholder:text-[var(--ink-4)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-subtle)] transition-[border-color,box-shadow] duration-150"
        />
        <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {inputValue ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Xóa từ khóa"
              className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
            >
              <X size={15} />
            </button>
          ) : null}
          <button type="submit" className="btn-ui btn-ui-dark btn-ui-sm h-8 px-3">
            Tìm
          </button>
        </div>
      </form>

      {/* Filter segmented row + recent history */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Lọc theo định dạng tài liệu"
          className="inline-flex items-center gap-1 p-1 rounded-[10px] bg-[var(--bg-surface-2)] border border-[var(--rule)] overflow-x-auto no-scrollbar self-start max-w-full"
        >
          {FILE_FILTERS.map((item) => {
            const active = selectedExt === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectExt(item.id)}
                className={`h-7 px-3 rounded-[7px] text-[12.5px] font-medium whitespace-nowrap transition-[background-color,color,box-shadow] duration-150 ${
                  active
                    ? "bg-[var(--bg-surface)] text-[var(--ink-1)] shadow-[var(--shadow-xs)]"
                    : "text-[var(--ink-2)] hover:text-[var(--ink-1)]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {recentSearches.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
            <span className="text-[var(--ink-3)] shrink-0">Gần đây:</span>
            {recentSearches.slice(0, 4).map((item) => {
              const label =
                item.search_query ||
                (item as unknown as { query?: string }).query ||
                "";
              if (!label) return null;
              return (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-1 h-7 pl-2.5 pr-1 rounded-full bg-[var(--bg-surface)] border border-[var(--rule)] text-[var(--ink-2)] shrink-0"
                >
                  <button
                    type="button"
                    onClick={() => onSearch(label)}
                    className="hover:text-[var(--ink-1)] transition-colors truncate max-w-[140px]"
                  >
                    {label}
                  </button>
                  {onDeleteHistory ? (
                    <button
                      type="button"
                      onClick={() => onDeleteHistory(item.id)}
                      aria-label={`Xóa lịch sử ${label}`}
                      className="w-5 h-5 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-colors"
                    >
                      <X size={11} />
                    </button>
                  ) : null}
                </span>
              );
            })}
            {onClearHistory ? (
              <button
                type="button"
                onClick={onClearHistory}
                className="text-[var(--ink-3)] hover:text-[var(--red-text)] px-1.5 shrink-0 transition-colors"
              >
                Xóa hết
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
};
