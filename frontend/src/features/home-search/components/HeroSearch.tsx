import React, { useState } from "react";
import { Search, X, MessageSquare } from "lucide-react";
import type { SearchHistoryItem } from "@features/home-search/types";
import { Button } from "@shared/components/ui/Button";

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
    <div className="sticky top-0 z-10 ui-glass-bar border-b border-[var(--rule)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <form onSubmit={handleSubmit} className="flex-1 min-w-0">
            <div className="flex items-center gap-2.5 h-10 px-3.5 rounded-full bg-[var(--bg-surface)] border border-[var(--rule-md)] focus-within:border-[var(--primary-text)] focus-within:shadow-[0_0_0_3px_var(--primary-fill)] transition-[border-color,box-shadow] duration-150">
              <Search size={16} className="text-[var(--ink-3)] shrink-0" aria-hidden="true" />
              <input
                type="search"
                value={inputValue}
                aria-label="Tìm kiếm tài liệu"
                autoComplete="off"
                placeholder="Tìm giáo trình, đề thi, môn học…"
                className="w-full min-w-0 bg-transparent text-base sm:text-[14px] text-[var(--ink-1)] placeholder:text-[var(--ink-4)] outline-none"
                onChange={(e) => {
                  const val = e.target.value;
                  setInputValue(val);
                  if (val === "") onSearch("");
                }}
              />
              {inputValue ? (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="p-1 text-[var(--ink-3)] hover:text-[var(--ink-1)] rounded-full transition-colors"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </form>

          <Button
            variant="secondary"
            size="md"
            onClick={onOpenAI}
            className="self-end sm:self-auto shrink-0"
          >
            <MessageSquare size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>Trợ lý AI</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Lọc theo định dạng"
            className="flex items-center gap-1 overflow-x-auto no-scrollbar"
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
                    "h-7 px-3 rounded-full text-[12px] font-medium whitespace-nowrap transition-colors duration-150",
                    active
                      ? "bg-[var(--ink-1)] text-[var(--canvas)]"
                      : "text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]",
                  ].join(" ")}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {recentSearches.length > 0 ? (
            <div className="hidden md:flex items-center gap-1.5 text-[12px] min-w-0 max-w-[60%] overflow-x-auto no-scrollbar">
              <span className="text-[var(--ink-3)] shrink-0">Gần đây:</span>
              {recentSearches.slice(0, 4).map((item) => (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-1 pl-2.5 pr-1 h-6 rounded-full bg-[var(--bg-surface)] border border-[var(--rule)] text-[var(--ink-2)] shrink-0"
                >
                  <button
                    type="button"
                    onClick={() => onSearch(item.search_query)}
                    className="hover:text-[var(--ink-1)] transition-colors max-w-[140px] truncate"
                  >
                    {item.search_query}
                  </button>
                  {onDeleteHistory ? (
                    <button
                      type="button"
                      onClick={() => onDeleteHistory(item.id)}
                      aria-label={`Xóa "${item.search_query}" khỏi lịch sử`}
                      className="p-0.5 text-[var(--ink-3)] hover:text-[var(--red-text)] rounded-full"
                    >
                      <X size={11} aria-hidden="true" />
                    </button>
                  ) : null}
                </span>
              ))}
              {onClearHistory ? (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="text-[var(--ink-3)] hover:text-[var(--red-text)] ml-1 shrink-0 transition-colors"
                >
                  Xóa hết
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
