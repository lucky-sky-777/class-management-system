import React, { useState } from "react";
import * as Icons from "@/components/lg/icons";
import { Button, SearchInput, Tabs } from "@shared/components/ui";
import type { SearchHistoryItem } from "@features/home-search/types";

interface HeroSearchProps {
  onSearch: (term: string) => void;
  currentQuery: string;
  selectedExt: string;
  onSelectExt: (ext: string) => void;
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
    <div className="space-y-3 rounded-[10px] border border-hairline bg-surface p-4 shadow-elev-1">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
      >
        <div className="min-w-0 flex-1">
          <SearchInput
            value={inputValue}
            onChange={(val) => {
              setInputValue(val);
              if (val === "") onSearch("");
            }}
            placeholder="Tìm giáo trình, đề thi, tên môn học…"
            ariaLabel="Tìm kiếm tài liệu học tập"
          />
        </div>
        <Button
          type="submit"
          variant="primary"
          size="md"
          leftIcon={<Icons.Search size={15} />}
          className="sm:w-auto"
        >
          Tìm kiếm
        </Button>
      </form>

      <div className="flex flex-col gap-2.5 border-t border-hairline pt-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          variant="segmented"
          items={FILE_FILTERS}
          value={selectedExt}
          onChange={onSelectExt}
          ariaLabel="Lọc theo định dạng tài liệu"
        />

        {recentSearches.length > 0 && (
          <div className="no-scrollbar flex min-w-0 items-center gap-1.5 overflow-x-auto text-xs">
            <span className="shrink-0 text-ink-3">Gần đây:</span>
            {recentSearches.map((item) => (
              <div
                key={item.id}
                className="inline-flex shrink-0 items-center overflow-hidden rounded-md border border-hairline bg-surface-2"
              >
                <button
                  type="button"
                  onClick={() => onSearch(item.search_query)}
                  className="max-w-36 cursor-pointer truncate py-1 pl-2 pr-1 text-ink-2 hover:text-ink"
                >
                  {item.search_query}
                </button>
                {onDeleteHistory && (
                  <button
                    type="button"
                    onClick={() => onDeleteHistory(item.id)}
                    aria-label={`Xóa từ khóa ${item.search_query}`}
                    className="cursor-pointer py-1 pl-0.5 pr-1.5 text-ink-3 hover:text-danger-text"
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
                className="shrink-0 cursor-pointer whitespace-nowrap px-1.5 py-1 text-ink-3 hover:text-danger-text"
              >
                Xóa lịch sử
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
