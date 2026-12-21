import { useState } from "react";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";
import { useTopics } from "../hooks/useTopics";

interface InterestSelectorProps {
  selected: string[];
  onChange: (selected: string[]) => void;
}

export const InterestSelector = ({
  selected,
  onChange,
}: InterestSelectorProps) => {
  const { topics, isLoading, error } = useTopics();
  const [showAll, setShowAll] = useState(false);

  const displayedTopics = showAll ? topics : topics.slice(0, 8);

  const toggleInterest = (name: string) => {
    onChange(
      selected.includes(name)
        ? selected.filter((item) => item !== name)
        : [...selected, name],
    );
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-ink-2">Lĩnh vực quan tâm</span>
        <span className="text-xs text-ink-3">Chọn nhiều</span>
      </div>

      {isLoading ? (
        <p className="text-xs text-ink-3">Đang tải lĩnh vực…</p>
      ) : error ? (
        <p role="alert" className="text-xs text-danger-text">
          {error}
        </p>
      ) : topics.length === 0 ? (
        <p className="text-xs text-ink-3">Chưa có lĩnh vực quan tâm.</p>
      ) : (
        <>
          <div
            role="group"
            aria-label="Lĩnh vực quan tâm"
            className="flex flex-wrap gap-1.5"
          >
            {displayedTopics.map((topic) => {
              const isSelected = selected.includes(topic.name);
              return (
                <button
                  key={topic.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleInterest(topic.name)}
                  className={cn(
                    "h-7 cursor-pointer rounded-md border px-2.5 text-xs font-medium transition-colors duration-fast",
                    isSelected
                      ? "border-accent-strong bg-accent-fill text-accent-ink"
                      : "border-hairline-strong bg-surface text-ink-2 hover:bg-surface-2 hover:text-ink",
                  )}
                >
                  {topic.name}
                </button>
              );
            })}
          </div>

          {topics.length > 8 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-accent-strong hover:underline"
              >
                {showAll ? (
                  <>
                    <Icons.Minus size={12} />
                    <span>Thu gọn</span>
                  </>
                ) : (
                  <>
                    <Icons.Plus size={12} />
                    <span className="tabular-nums">
                      Xem thêm ({topics.length - 8})
                    </span>
                  </>
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
