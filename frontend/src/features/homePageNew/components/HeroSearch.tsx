import React, { useState } from "react";
import { Search, ArrowRight, X } from "lucide-react";

interface HeroSearchProps {
  onSearch: (term: string) => void;
  currentQuery: string;
}

export const HeroSearch: React.FC<HeroSearchProps> = ({
  onSearch,
  currentQuery,
}) => {
  const [inputValue, setInputValue] = useState(currentQuery);
  const [prevQuery, setPrevQuery] = useState(currentQuery);

  if (currentQuery !== prevQuery) {
    setInputValue(currentQuery);
    setPrevQuery(currentQuery);
  }

  const handleSearchSubmit = () => {
    onSearch(inputValue);
  };

  const handleClear = () => {
    setInputValue("");
    onSearch("");
  };

  return (
    <div className="text-center space-y-3">
      <h1 className="text-2xl sm:text-4xl font-serif font-semibold text-[var(--ink-1)] tracking-tight">
        Tìm kiếm tài liệu học tập
      </h1>
      <p className="text-[var(--ink-2)] text-sm sm:text-base max-w-xl mx-auto">
        Khám phá và chia sẻ kiến thức cùng cộng đồng sinh viên
      </p>

      <div className="max-w-[680px] mx-auto pt-4 relative">
        <label htmlFor="hero-doc-search" className="sr-only">
          Tìm kiếm tài liệu
        </label>
        <div className="flex items-center gap-2 pl-4 pr-2 py-2 rounded-full border border-[var(--rule-md)] shadow-[var(--shadow-sm)] bg-[var(--bg-surface)] focus-within:border-[var(--primary)] focus-within:ring-2 focus-within:ring-[var(--primary)]/15 transition-[border-color,box-shadow] duration-150">
          <Search
            className="h-5 w-5 text-[var(--ink-3)] shrink-0"
            aria-hidden="true"
          />

          <input
            id="hero-doc-search"
            type="text"
            value={inputValue}
            className="flex-1 min-w-0 bg-transparent text-[var(--ink-1)] placeholder:text-[var(--ink-4)] focus:outline-none text-sm sm:text-base py-1"
            placeholder="Nhập tên tài liệu, môn học hoặc chủ đề…"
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
              aria-label="Xóa từ khóa tìm kiếm"
              className="p-2 text-[var(--ink-3)] hover:text-[var(--ink-1)] rounded-full hover:bg-[var(--bg-surface-2)] transition-colors shrink-0"
            >
              <X size={16} />
            </button>
          )}

          <button
            type="button"
            onClick={handleSearchSubmit}
            aria-label="Tìm kiếm tài liệu"
            className="w-10 h-10 bg-[var(--primary)] text-white flex items-center justify-center rounded-full hover:bg-[var(--primary-hover)] active:scale-95 transition-[background-color,transform] duration-150 shrink-0"
          >
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
