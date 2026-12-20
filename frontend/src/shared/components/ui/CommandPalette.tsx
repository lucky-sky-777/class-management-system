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
          className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]"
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
            aria-label="Điều hướng nhanh"
            initial={{ opacity: 0, scale: 0.98, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -6 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-surface text-ink shadow-lg"
          >
            <div className="flex items-center gap-3 border-b border-border px-4 py-3">
              <Icons.Search size={18} className="shrink-0 text-ink-3" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Tìm trang, lớp học, thao tác nhanh…"
                aria-label="Tìm kiếm điều hướng nhanh"
                className="flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-3"
              />
              <button
                type="button"
                onClick={handleClose}
                className="cursor-pointer rounded border border-border bg-surface-subtle px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink-2 hover:text-ink"
              >
                ESC
              </button>
            </div>

            <div className="custom-scrollbar max-h-[55vh] overflow-y-auto p-2">
              {grouped.length === 0 ? (
                <div className="py-10 text-center text-sm text-ink-2">
                  Không tìm thấy kết quả phù hợp cho “{query}”.
                </div>
              ) : (
                grouped.map(([group, groupItems]) => (
                  <div key={group} className="mb-2 last:mb-0">
                    <div className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-ink-3 uppercase">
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
                              "flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                              isActive
                                ? "bg-accent-soft text-accent-text"
                                : "text-ink hover:bg-surface-subtle",
                            )}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              {item.icon && (
                                <span
                                  className={cn(
                                    "inline-flex shrink-0",
                                    isActive ? "text-accent-text" : "text-ink-3",
                                  )}
                                >
                                  {item.icon}
                                </span>
                              )}
                              <span className="truncate font-medium">
                                {item.label}
                              </span>
                            </span>
                            {item.hint && (
                              <span className="shrink-0 text-xs text-ink-3">
                                {item.hint}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-border bg-surface-subtle px-4 py-2 text-[11px] text-ink-2">
              <div className="flex items-center gap-3">
                <span>↑↓ Di chuyển</span>
                <span>↵ Chọn</span>
              </div>
              <span>Esc Đóng</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
