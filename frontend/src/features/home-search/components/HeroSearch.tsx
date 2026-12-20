import React, { useState } from "react";
import { Icons, SearchField, SegmentedControl } from "@/components/lg";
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
  { value: "all", label: "Tất cả" },
  { value: "pdf", label: "PDF" },
  { value: "doc", label: "Word" },
  { value: "ppt", label: "Slide" },
  { value: "xls", label: "Excel" },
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
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSubmit} className="min-w-0 flex-1 sm:max-w-xl">
          <SearchField
            value={inputValue}
            onChange={(val) => {
              setInputValue(val);
              if (val === "") onSearch("");
            }}
            placeholder="Tìm giáo trình, đề thi, tên môn học…"
          />
        </form>

        <Button
          variant="primary"
          size="md"
          onClick={onOpenAI}
          leftIcon={<Icons.Assistant size={16} />}
        >
          Trợ lý AI
        </Button>
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-full overflow-x-auto no-scrollbar">
          <SegmentedControl
            aria-label="Lọc theo định dạng tài liệu"
            size="sm"
            value={selectedExt}
            onChange={onSelectExt}
            options={FILE_FILTERS}
          />
        </div>

        {recentSearches.length > 0 && (
          <div className="no-scrollbar flex min-w-0 items-center gap-1.5 overflow-x-auto text-ui-caption">
            <span className="shrink-0 text-ink-2">Gần đây:</span>
            {recentSearches.map((item) => (
              <div
                key={item.id}
                className="inline-flex shrink-0 items-center overflow-hidden rounded-pill border border-hairline bg-surface"
              >
                <button
                  type="button"
                  onClick={() => onSearch(item.search_query)}
                  className="max-w-40 truncate py-1 pr-1.5 pl-2.5 text-ink-2 hover:text-ink"
                >
                  {item.search_query}
                </button>
                {onDeleteHistory && (
                  <button
                    type="button"
                    onClick={() => onDeleteHistory(item.id)}
                    aria-label={`Xóa từ khóa ${item.search_query}`}
                    className="py-1 pr-2 pl-1 text-ink-2 hover:text-danger-text"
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
                className="shrink-0 whitespace-nowrap px-1.5 py-1 text-ink-2 hover:text-danger-text"
              >
                Xóa hết
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
