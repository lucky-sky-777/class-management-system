import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Icons } from "@shared/components/icons";
import { cn } from "@/lib/cn";

export interface CommandItem {
  id: string;
  label: string;
  group: string;
  hint?: string;
  icon?: React.ReactNode;
  keywords?: string;
  onSelect: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  items: CommandItem[];
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  items,
}) => {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.hint && item.hint.toLowerCase().includes(q)) ||
        (item.keywords && item.keywords.toLowerCase().includes(q)),
    );
  }, [items, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    for (const item of filtered) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => inputRef.current?.focus());

    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const handleClose = () => {
    setQuery("");
    setActiveIndex(0);
    onClose();
  };

  const handleSelect = (item: CommandItem) => {
    handleClose();
    item.onSelect();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      handleClose();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length === 0 ? 0 : (prev + 1) % filtered.length,
      );
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length === 0 ? 0 : (prev - 1 + filtered.length) % filtered.length,
      );
      return;
    }
    if (e.key === "Enter" && filtered[activeIndex]) {
      e.preventDefault();
      handleSelect(filtered[activeIndex]);
    }
  };

  if (typeof document === "undefined") return null;

  const safeActiveIndex = Math.min(activeIndex, Math.max(0, filtered.length - 1));
  let flatIdx = -1;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          data-density="product"
          className="lg-root fixed inset-0 z-modal flex items-start justify-center px-4 pt-[12vh] overscroll-contain"
          onKeyDown={handleKeyDown}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="absolute inset-0 bg-scrim"
            onClick={handleClose}
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Tìm kiếm và điều hướng nhanh"
            initial={{ opacity: 0, scale: 0.98, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -6 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex w-full max-w-lg flex-col overflow-hidden rounded-ui-window border border-hairline-strong bg-surface text-ink shadow-elev-3"
          >
            <div className="flex items-center gap-2.5 border-b border-hairline px-4 py-3">
              <Icons.Search size={18} className="shrink-0 text-ink-3" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Tìm trang, nhóm học hoặc thao tác nhanh…"
                aria-label="Tìm kiếm nhanh"
                className="w-full bg-transparent text-ui-body text-ink outline-none placeholder:text-ink-3"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                  className="cursor-pointer rounded-ui-control px-1.5 py-0.5 text-ui-caption text-ink-2 hover:bg-ink/[0.06]"
                >
                  Xóa
                </button>
              )}
              <kbd className="hidden rounded border border-hairline bg-canvas-subtle px-1.5 py-0.5 font-mono text-ui-caption text-ink-3 sm:inline-block">
                Esc
              </kbd>
            </div>

            <div className="custom-scrollbar max-h-[55vh] overflow-y-auto p-2">
              {grouped.length === 0 ? (
                <div className="py-10 text-center text-ui-callout text-ink-2">
                  Không tìm thấy kết quả phù hợp cho &ldquo;{query}&rdquo;.
                </div>
              ) : (
                <div className="space-y-3">
                  {grouped.map(([group, groupItems]) => (
                    <div key={group}>
                      <div className="px-2.5 pb-1 text-ui-caption font-semibold tracking-wider text-ink-3 uppercase">
                        {group}
                      </div>
                      <div className="space-y-0.5">
                        {groupItems.map((item) => {
                          flatIdx += 1;
                          const currentIdx = flatIdx;
                          const isActive = currentIdx === safeActiveIndex;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onMouseEnter={() => setActiveIndex(currentIdx)}
                              onClick={() => handleSelect(item)}
                              className={cn(
                                "flex w-full cursor-pointer items-center gap-3 rounded-ui-control px-2.5 py-2 text-left transition-colors duration-fast",
                                isActive
                                  ? "bg-accent/[0.1] text-ink"
                                  : "text-ink hover:bg-ink/[0.04]",
                              )}
                            >
                              {item.icon && (
                                <span
                                  className={cn(
                                    "inline-flex shrink-0",
                                    isActive ? "text-accent-strong" : "text-ink-2",
                                  )}
                                >
                                  {item.icon}
                                </span>
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-ui-body font-medium text-ink">
                                  {item.label}
                                </div>
                              </div>
                              {item.hint && (
                                <span className="shrink-0 rounded border border-hairline bg-canvas-subtle px-1.5 py-0.5 font-mono text-ui-caption text-ink-2">
                                  {item.hint}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-hairline bg-canvas-subtle px-4 py-2 text-ui-caption text-ink-3">
              <span>↑↓ Di chuyển · ↵ Chọn</span>
              <span>Esc Đóng</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
