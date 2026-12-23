import { useEffect, useId, useRef, useState } from "react";
import { Icons } from "@shared/components/icons";
import { cn } from "@/lib/cn";
import { useSearchHistory } from "../hooks/useSearchHistory";
import { sortHistory } from "../sortHistory";

interface HomeSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: (term: string) => void;
}

function renderHighlightedQuery(text: string, query: string) {
  const display = text.normalize("NFC");
  const term = query.trim().normalize("NFC").toLocaleLowerCase("vi");
  if (!term) return display;

  const normalized = display.toLocaleLowerCase("vi");
  const index = normalized.indexOf(term);
  if (index === -1 || normalized.length !== display.length) return display;

  return (
    <>
      {display.slice(0, index)}
      <strong className="font-semibold text-ink">
        {display.slice(index, index + term.length)}
      </strong>
      {display.slice(index + term.length)}
    </>
  );
}

export function HomeSearchInput({
  value,
  onChange,
  onSearch,
}: HomeSearchInputProps) {
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();
  const keyboardNavRef = useRef(false);

  const { recentSearches, handleDeleteHistory, handleClearHistory } = useSearchHistory();
  const rankedHistory = sortHistory(recentSearches, value);
  const hasHistory = rankedHistory.length > 0;
  const isExpanded = open && hasHistory;
  const hasQuery = value.trim().length > 0;
  const safeActiveIndex =
    isExpanded && activeIndex >= 0 && activeIndex < rankedHistory.length
      ? activeIndex
      : -1;
  const activeOptionId =
    safeActiveIndex >= 0
      ? `${listboxId}-option-${rankedHistory[safeActiveIndex].id}`
      : undefined;

  useEffect(() => {
    if (!keyboardNavRef.current || !activeOptionId) return;
    keyboardNavRef.current = false;
    const option = listRef.current?.querySelector<HTMLElement>(
      `[id="${activeOptionId}"]`,
    );
    option?.scrollIntoView({ block: "nearest" });
  }, [activeOptionId]);

  const focusInput = () => inputRef.current?.focus();

  const handleClose = () => {
    setOpen(false);
    setActiveIndex(-1);
  };

  return (
    <div
      className="relative h-12 w-full"
      onFocus={() => {
        setFocused(true);
        setOpen(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
          handleClose();
        }
      }}
    >
      <div
        className={cn(
          "absolute inset-x-0 top-0 z-popover overflow-hidden rounded-3xl bg-surface transition-shadow duration-fast ease-lg-out",
          isExpanded
            ? "shadow-[0_0_0_1px_rgb(var(--lg-ink)/0.16),var(--lg-shadow-2)]"
            : focused
              ? "shadow-[0_0_0_1.5px_rgb(var(--lg-accent-strong)),0_0_0_4px_rgb(var(--lg-accent)/0.14),var(--lg-shadow-1)]"
              : "shadow-[0_0_0_1px_var(--lg-hairline-strong),var(--lg-shadow-1)] [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[0_0_0_1px_rgb(var(--lg-ink)/0.22),var(--lg-shadow-2)]",
        )}
      >
        {/* Top search input row */}
        <div
          className="flex h-12 w-full items-center gap-3 pl-4 pr-2"
          onClick={(event) => {
            if (event.target !== inputRef.current && !(event.target instanceof HTMLButtonElement)) {
              focusInput();
            }
          }}
        >
          <Icons.Search
            size={18}
            className={cn(
              "shrink-0 transition-colors duration-fast ease-lg-out",
              focused || isExpanded ? "text-ink-2" : "text-ink-3",
            )}
          />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            autoComplete="off"
            aria-label="Tìm kiếm tài liệu"
            aria-expanded={isExpanded}
            aria-controls={isExpanded ? listboxId : undefined}
            aria-autocomplete="list"
            aria-activedescendant={activeOptionId}
            value={value}
            placeholder="Tìm kiếm tài liệu…"
            onClick={() => setOpen(true)}
            onChange={(event) => {
              onChange(event.target.value);
              setActiveIndex(-1);
              setOpen(true);
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;

              if (event.key === "Escape" && isExpanded) {
                event.preventDefault();
                handleClose();
                return;
              }

              if (event.key === "Enter" && safeActiveIndex >= 0) {
                event.preventDefault();
                const selected = rankedHistory[safeActiveIndex];
                handleClose();
                onSearch(selected.search_query);
                return;
              }

              if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
              if (!hasHistory) return;

              event.preventDefault();
              keyboardNavRef.current = true;
              if (!open) {
                setOpen(true);
                setActiveIndex(
                  event.key === "ArrowDown" ? 0 : rankedHistory.length - 1,
                );
                return;
              }

              setActiveIndex((prev) => {
                if (event.key === "ArrowDown") {
                  return prev >= rankedHistory.length - 1 ? -1 : prev + 1;
                }
                return prev <= -1 ? rankedHistory.length - 1 : prev - 1;
              });
            }}
            className="h-full min-w-0 flex-1 bg-transparent text-ui-body text-ink outline-none placeholder:text-ink-3 pointer-coarse:text-[1rem] [&::-webkit-search-cancel-button]:hidden"
          />
          {value && (
            <button
              type="button"
              aria-label="Xóa từ khóa tìm kiếm"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                onChange("");
                setActiveIndex(-1);
                setOpen(true);
                focusInput();
              }}
              className="lg-press lg-hit inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-pill text-ink-3 hover:bg-ink/[0.06] hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong pointer-coarse:size-10"
            >
              <Icons.X size={16} />
            </button>
          )}
        </div>

        {/* Connected expandable search history panel */}
        <div
          aria-hidden={!isExpanded}
          inert={!isExpanded || undefined}
          onMouseDown={(event) => event.preventDefault()}
          className={cn(
            "grid transition-[grid-template-rows,opacity] ease-lg-out motion-reduce:transition-[opacity]",
            isExpanded
              ? "grid-rows-[1fr] opacity-100 duration-fast"
              : "pointer-events-none grid-rows-[0fr] opacity-0 duration-press",
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="mx-4 border-t border-hairline" aria-hidden="true" />

            <div className="flex items-center justify-between pl-4 pr-2 pt-2.5 pb-1">
              <span className="text-ui-caption font-medium text-ink-2">
                Tìm kiếm gần đây
              </span>
              <button
                type="button"
                onClick={() => {
                  focusInput();
                  setActiveIndex(-1);
                  void handleClearHistory();
                }}
                className="lg-hit cursor-pointer rounded-ui-control px-2 py-1 text-ui-caption font-medium text-ink-2 transition-colors duration-fast ease-lg-out hover:bg-danger/[0.08] hover:text-danger-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
              >
                Xóa tất cả
              </button>
            </div>

            <ul
              ref={listRef}
              id={listboxId}
              role="listbox"
              aria-label="Lịch sử tìm kiếm"
              onMouseLeave={() => setActiveIndex(-1)}
              className="custom-scrollbar max-h-[min(20rem,36dvh)] overflow-y-auto overscroll-contain pb-3"
            >
              {rankedHistory.map((item, index) => {
                const isActive = index === safeActiveIndex;
                return (
                  <li
                    key={item.id}
                    role="presentation"
                    onMouseEnter={() => setActiveIndex(index)}
                    className={cn(
                      "group flex items-center gap-1 pl-4 pr-2 transition-colors duration-press ease-lg-out focus-within:bg-ink/[0.04]",
                      isActive ? "bg-accent/[0.09]" : "hover:bg-ink/[0.04]",
                    )}
                  >
                    <div
                      id={`${listboxId}-option-${item.id}`}
                      role="option"
                      aria-selected={isActive}
                      onClick={() => {
                        handleClose();
                        onSearch(item.search_query);
                      }}
                      className={cn(
                        "flex min-h-10 min-w-0 flex-1 cursor-pointer items-center gap-3 py-1.5 text-left text-ui-body pointer-coarse:min-h-11",
                        hasQuery ? "text-ink-2" : "text-ink",
                      )}
                    >
                      <Icons.Clock
                        size={18}
                        className={cn(
                          "shrink-0 transition-colors duration-press ease-lg-out",
                          isActive ? "text-accent-strong" : "text-ink-3",
                        )}
                      />
                      <span className="truncate">
                        {renderHighlightedQuery(item.search_query, value)}
                      </span>
                    </div>

                    <button
                      type="button"
                      aria-label={`Xóa từ khóa ${item.search_query}`}
                      onClick={() => {
                        focusInput();
                        setActiveIndex(-1);
                        void handleDeleteHistory(item.id);
                      }}
                      className="lg-hit inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-pill text-ink-3 transition-colors duration-fast ease-lg-out hover:bg-ink/[0.08] hover:text-danger-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong pointer-coarse:size-10"
                    >
                      <Icons.X size={15} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
