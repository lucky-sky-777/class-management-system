import React, { useState } from "react";
import { Button, Icons, SearchField, UICard } from "@/components/lg";
import { cn } from "@/lib/cn";

interface HeroSearchProps {
  onSearch: (term: string) => void;
  currentQuery: string;
  recentSearches?: string[];
  selectedExt: string;
  onSelectExt: (ext: string) => void;
  onOpenAI: () => void;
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
}) => {
  const [inputValue, setInputValue] = useState(currentQuery);
  const [prevQuery, setPrevQuery] = useState(currentQuery);

  if (currentQuery !== prevQuery) {
    setInputValue(currentQuery);
    setPrevQuery(currentQuery);
  }

  const handleSearchSubmit = () => {
    onSearch(inputValue.trim());
  };

  return (
    <UICard className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div
          className="min-w-0 flex-1"
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearchSubmit();
          }}
        >
          <SearchField
            value={inputValue}
            onChange={(val) => {
              setInputValue(val);
              if (val === "") onSearch("");
            }}
            placeholder="Tìm giáo trình, đề thi, tên môn học..."
          />
        </div>

        <div className="flex items-center justify-end gap-2 shrink-0">
          <Button type="button" variant="secondary" size="ui" onClick={handleSearchSubmit}>
            Tìm kiếm
          </Button>
          <Button type="button" variant="secondary" size="ui" onClick={onOpenAI}>
            <Icons.Chat size={16} />
            <span>Trợ lý AI</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {FILE_FILTERS.map((item) => {
            const active = selectedExt === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectExt(item.id)}
                className={cn(
                  "lg-press inline-flex h-7 shrink-0 items-center rounded-pill px-3 text-ui-subhead transition-colors",
                  active
                    ? "bg-ink text-canvas"
                    : "bg-surface-2 text-ink-2 hover:text-ink",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {recentSearches.length > 0 && (
          <div className="hidden items-center gap-1.5 md:flex">
            <span className="text-ui-subhead text-ink-2">Gần đây:</span>
            {recentSearches.slice(0, 4).map((term, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onSearch(term)}
                className="inline-flex h-7 items-center rounded-pill border border-hairline px-2.5 text-ui-subhead text-ink-2 transition-colors hover:bg-ink/[0.04] hover:text-ink"
              >
                {term}
              </button>
            ))}
          </div>
        )}
      </div>
    </UICard>
  );
};
