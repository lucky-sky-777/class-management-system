// src/features/homePageNew/components/HeroSearch.tsx
import React, { useState } from "react";
import { Search, X, Sparkles, Compass } from "lucide-react";
import type { SearchHistoryItem } from "@features/homePageNew/types";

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

  const handleSearchSubmit = () => {
    onSearch(inputValue.trim());
  };

  const handleClear = () => {
    setInputValue("");
    onSearch("");
  };

  return (
    <div className="sticky top-0 z-10 bg-[var(--bg-surface)]/80 backdrop-blur-xl border-b border-[var(--rule)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 space-y-3.5">
        {/* Hàng 1: Thương hiệu + Thanh Search trung tâm + Nút AI */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Logo / Tên không gian */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[var(--ink-1)] text-[var(--bg-surface)] flex items-center justify-center">
              <Compass size={19} />
            </div>
            <div>
              <h1 className="text-base font-bold text-[var(--ink-1)] leading-none">
                Học Liệu Mở
              </h1>
              <p className="text-[11px] text-[var(--ink-3)] mt-1">
                Thư viện tri thức sinh viên
              </p>
            </div>
          </div>

          {/* Thanh tìm kiếm dạng viên thuốc lớn */}
          <div className="flex-1 max-w-xl">
            <div className="relative flex items-center bg-[var(--bg-surface-2)] hover:bg-[var(--bg-surface)] focus-within:bg-[var(--bg-surface)] border border-[var(--rule)] focus-within:border-[var(--primary)] focus-within:ring-4 focus-within:ring-[var(--primary)]/10 rounded-full px-4 py-2 transition-all">
              <Search size={16} className="text-[var(--ink-3)] shrink-0" />
              <input
                type="text"
                value={inputValue}
                className="w-full px-3 bg-transparent text-sm text-[var(--ink-1)] placeholder:text-[var(--ink-4)] focus:outline-none"
                placeholder="Tìm giáo trình, đề thi, tên môn học..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSearchSubmit();
                }}
                onChange={(e) => {
                  const val = e.target.value;
                  setInputValue(val);
                  if (val === "") onSearch("");
                }}
              />
              {inputValue && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="p-1 text-[var(--ink-3)] hover:text-[var(--ink-1)] rounded-full"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Nút Trợ lý AI tách biệt hoàn toàn màu sắc */}
          <button
            type="button"
            onClick={onOpenAI}
            className="self-end md:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-sm hover:shadow-md transition-all shrink-0"
          >
            <Sparkles size={14} />
            <span>Trợ lý AI</span>
          </button>
        </div>

        {/* Hàng 2: Bộ lọc định dạng + Từ khóa tìm kiếm gần đây */}
        <div className="flex items-center justify-between gap-4 overflow-x-auto no-scrollbar pt-0.5">
          {/* Bộ lọc viên thuốc */}
          <div className="flex items-center gap-1.5 shrink-0">
            {FILE_FILTERS.map((item) => {
              const active = selectedExt === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectExt(item.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                    active
                      ? "bg-[var(--ink-1)] text-[var(--bg-surface)]"
                      : "text-[var(--ink-2)] hover:bg-[var(--bg-surface-2)]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Từ khóa gần đây nằm gọn bên phải */}
          {recentSearches.length > 0 && (
            <div className="hidden sm:flex items-center gap-2 text-xs shrink-0">
              <span className="text-[var(--ink-4)]">Gần đây:</span>
              {recentSearches.map((item) => (
                <div
                  key={item.id}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-[var(--rule)] text-[var(--ink-2)] hover:border-[var(--primary)] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSearch(item.search_query)}
                    className="hover:text-[var(--primary)]"
                  >
                    {item.search_query}
                  </button>
                  {onDeleteHistory && (
                    <button
                      type="button"
                      onClick={() => onDeleteHistory(item.id)}
                      className="text-[var(--ink-4)] hover:text-rose-500 ml-0.5"
                      title="Xóa"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))}
              {onClearHistory && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="text-[var(--ink-4)] hover:text-rose-500 underline ml-1"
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
