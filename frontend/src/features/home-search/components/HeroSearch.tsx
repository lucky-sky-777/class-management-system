import React, { useState } from "react";
import { Icons } from "@shared/components/icons";
import { Button, SearchInput, Tabs } from "@shared/components/ui";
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

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Kho học liệu mở
          </h1>
          <p className="mt-1 text-sm text-ink-2">
            Tìm kiếm giáo trình, bài giảng, đề thi và hỏi đáp trực tiếp cùng trợ lý AI.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={onOpenAI}
          leftIcon={<Icons.Assistant size={16} />}
        >
          Hỏi trợ lý AI
        </Button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-3 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSubmit} className="min-w-0 flex-1 sm:max-w-lg">
          <SearchInput
            value={inputValue}
            onChange={(val) => {
              setInputValue(val);
              if (val === "") onSearch("");
            }}
            placeholder="Tìm giáo trình, đề thi, tên môn học…"
          />
        </form>

        <Tabs
          items={FILE_FILTERS}
          value={selectedExt}
          onChange={onSelectExt}
          variant="segmented"
          ariaLabel="Lọc theo định dạng tài liệu"
        />
      </div>

      {recentSearches.length > 0 && (
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto text-xs">
          <span className="shrink-0 font-medium text-ink-3">Tìm gần đây:</span>
          {recentSearches.map((item) => (
            <div
              key={item.id}
              className="inline-flex shrink-0 items-center overflow-hidden rounded-full border border-border bg-surface text-ink-2"
            >
              <button
                type="button"
                onClick={() => onSearch(item.search_query)}
                className="max-w-44 cursor-pointer truncate py-1 pr-1.5 pl-2.5 transition-colors hover:text-ink"
              >
                {item.search_query}
              </button>
              {onDeleteHistory && (
                <button
                  type="button"
                  onClick={() => onDeleteHistory(item.id)}
                  aria-label={`Xóa từ khóa ${item.search_query}`}
                  className="cursor-pointer py-1 pr-2 pl-1 text-ink-3 transition-colors hover:text-danger-text"
                >
                  <Icons.X size={12} />
                </button>
              )}
            </div>
          ))}
          {onClearHistory && (
            <button
              type="button"
              onClick={onClearHistory}
              className="shrink-0 cursor-pointer whitespace-nowrap px-2 py-1 font-medium text-ink-3 transition-colors hover:text-danger-text"
            >
              Xóa tất cả
            </button>
          )}
        </div>
      )}
    </div>
  );
};
