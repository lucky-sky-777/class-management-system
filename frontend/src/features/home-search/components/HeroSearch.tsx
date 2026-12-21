import React, { useState } from "react";
import { Icons, SegmentedControl } from "@/components/lg";
import { cn } from "@/lib/cn";
import { Input, Tabs } from "@shared/components/ui";
import type { SearchHistoryItem } from "@features/home-search/types";

interface HeroSearchProps {
  onSearch: (term: string) => void;
  currentQuery: string;
  selectedExt: string;
  onSelectExt: (ext: string) => void;
  viewMode: "list" | "grid";
  onViewModeChange: (mode: "list" | "grid") => void;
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
  viewMode,
  onViewModeChange,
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
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <form onSubmit={handleSubmit} className="min-w-0 flex-1">
          <Input
            type="search"
            value={inputValue}
            onChange={(e) => {
              const val = e.target.value;
              setInputValue(val);
              if (val === "") onSearch("");
            }}
            placeholder="Tìm giáo trình, đề thi, bài giảng hoặc tên môn học…"
            aria-label="Tìm kiếm học liệu"
            leftIcon={<Icons.Search size={16} />}
            rightElement={
              inputValue ? (
                <button
                  type="button"
                  onClick={() => {
                    setInputValue("");
                    onSearch("");
                  }}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="ws-icon-btn -mr-1.5"
                >
                  <Icons.X size={14} />
                </button>
              ) : undefined
            }
          />
        </form>

        <div className="shrink-0 self-end sm:self-auto">
          <SegmentedControl
            aria-label="Chế độ hiển thị tài liệu"
            size="sm"
            value={viewMode}
            onChange={onViewModeChange}
            options={[
              { value: "list", label: <Icons.List size={16} /> },
              { value: "grid", label: <Icons.Grid size={16} /> },
            ]}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          items={FILE_FILTERS}
          value={selectedExt}
          onChange={onSelectExt}
          ariaLabel="Lọc theo định dạng tài liệu"
          className={cn("border-b-0 sm:flex-1")}
        />
      </div>

      {recentSearches.length > 0 && (
        <div className="no-scrollbar flex min-w-0 items-center gap-1.5 overflow-x-auto text-ui-caption">
          <span className="shrink-0 text-ink-3">Tìm gần đây:</span>
          {recentSearches.map((item) => (
            <div
              key={item.id}
              className="inline-flex shrink-0 items-center overflow-hidden rounded-ui-control border border-hairline bg-surface"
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
                  className="py-1 pr-2 pl-1 text-ink-3 hover:text-danger-text"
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
  );
};
