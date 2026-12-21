import React from "react";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
  onClear?: () => void;
  autoFocus?: boolean;
  disabled?: boolean;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = "Tìm kiếm…",
  className = "",
  ariaLabel,
  onClear,
  autoFocus = false,
  disabled = false,
}) => {
  const handleClear = () => {
    onChange("");
    onClear?.();
  };

  return (
    <div
      className={cn(
        "cm-input-touch flex h-9 w-full min-w-0 items-center gap-2 rounded-lg border border-hairline-strong bg-surface px-3 text-sm text-ink",
        "transition-colors duration-fast hover:border-ink-4 focus-within:border-accent-strong focus-within:ring-2 focus-within:ring-accent/15",
        disabled && "cursor-not-allowed bg-surface-2 opacity-60",
        className,
      )}
    >
      <Icons.Search size={15} className="shrink-0 text-ink-3" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel || placeholder}
        autoFocus={autoFocus}
        disabled={disabled}
        className="h-full min-w-0 flex-1 bg-transparent text-inherit outline-none placeholder:text-ink-4 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && !disabled && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Xóa từ khóa tìm kiếm"
          className="cm-hit -mr-1 grid size-5 shrink-0 place-items-center rounded text-ink-3 hover:bg-surface-2 hover:text-ink"
        >
          <Icons.X size={13} />
        </button>
      )}
    </div>
  );
};
