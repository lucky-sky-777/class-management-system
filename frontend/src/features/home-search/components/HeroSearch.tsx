import React, { useState } from "react";
import { Search, X, Sparkles, BookOpenCheck } from "lucide-react";
import { Button } from "@shared/components/ui";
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
    <div className="sticky top-0 z-[80] bg-[var(--bg-surface)]/95 backdrop-blur-md border-b border-[var(--rule)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 space-y-3">
        {/* Row 1: Title + Search form + AI trigger */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-9 h-9 rounded-[var(--r-md)] bg-[var(--primary-fill)] text-[var(--primary)] border border-[var(--primary-border)] flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <BookOpenCheck size={18} />
              </div>
              <div className="min-w-0">
                <h1 className="text-base font-bold text-[var(--ink-1)] leading-tight truncate">
                  Học liệu mở
                </h1>
                <p className="text-xs text-[var(--ink-3)] truncate">
                  Thư viện tài liệu dùng chung
                </p>
              </div>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={onOpenAI}
              leftIcon={<Sparkles size={15} aria-hidden="true" />}
              className="md:hidden"
            >
              Trợ lý AI
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 md:max-w-xl min-w-0">
            <div className="flex items-center gap-2 rounded-full border border-[var(--rule-md)] bg-[var(--bg-surface-2)] focus-within:bg-[var(--bg-surface)] focus-within:border-[var(--primary)] focus-within:ring-2 focus-within:ring-[var(--primary)]/15 px-3.5 h-10 transition-[background-color,border-color,box-shadow] duration-150">
              <Search
                size={16}
                className="text-[var(--ink-3)] shrink-0"
                aria-hidden="true"
              />
              <input
                type="search"
                value={inputValue}
                aria-label="Tìm kiếm tài liệu"
                onChange={(e) => {
                  const val = e.target.value;
                  setInputValue(val);
                  if (val === "") onSearch("");
                }}
                placeholder="Tìm giáo trình, đề thi, tên môn học…"
                className="w-full min-w-0 flex-1 bg-transparent text-sm text-[var(--ink-1)] placeholder:text-[var(--ink-3)] outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {inputValue && (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="h-7 w-7 inline-flex items-center justify-center rounded-full text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-3)] transition-[background-color,color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>
          </form>

          <Button
            variant="primary"
            size="md"
            onClick={onOpenAI}
            leftIcon={<Sparkles size={15} aria-hidden="true" />}
            className="hidden md:inline-flex"
          >
            Trợ lý AI
          </Button>
        </div>

        {/* Row 2: Format filters + Recent searches */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div
            role="group"
            aria-label="Lọc theo định dạng tài liệu"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
          >
            {FILE_FILTERS.map((item) => {
              const active = selectedExt === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectExt(item.id)}
                  className={[
                    "px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 border",
                    "transition-[background-color,color,border-color,transform] duration-140 ease-[var(--ease-out)] active:scale-[0.96]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
                    active
                      ? "bg-[var(--ink-1)] text-[var(--bg-surface)] border-[var(--ink-1)]"
                      : "bg-[var(--bg-surface)] text-[var(--ink-2)] border-[var(--rule)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]",
                  ].join(" ")}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {recentSearches.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-xs min-w-0">
              <span className="text-[var(--ink-3)] shrink-0">Gần đây:</span>
              {recentSearches.map((item) => (
                <div
                  key={item.id}
                  className="inline-flex items-center rounded-full border border-[var(--rule)] bg-[var(--bg-surface)] shrink-0 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => onSearch(item.search_query)}
                    className="pl-2.5 pr-1.5 py-1 text-[var(--ink-2)] hover:text-[var(--primary)] transition-[color] duration-140 max-w-[160px] truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-inset"
                  >
                    {item.search_query}
                  </button>
                  {onDeleteHistory && (
                    <button
                      type="button"
                      onClick={() => onDeleteHistory(item.id)}
                      aria-label={`Xóa từ khóa ${item.search_query}`}
                      className="pr-2 pl-1 py-1 text-[var(--ink-3)] hover:text-[var(--red-text)] transition-[color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-inset"
                    >
                      <X size={12} aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
              {onClearHistory && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="text-[var(--ink-3)] hover:text-[var(--red-text)] font-medium whitespace-nowrap px-1.5 py-1 rounded-[var(--r-xs)] shrink-0 transition-[color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                >
                  Xóa hết
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
