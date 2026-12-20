import { useState } from "react";
import { Plus, Minus } from "lucide-react";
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
        <span className="text-xs font-semibold text-[var(--ink-2)]">
          Lĩnh vực quan tâm
        </span>
        <span className="text-xs text-[var(--ink-3)]">Chọn nhiều</span>
      </div>

      {isLoading ? (
        <p className="text-xs text-[var(--ink-3)]">Đang tải lĩnh vực…</p>
      ) : error ? (
        <p role="alert" className="text-xs text-[var(--red-text)]">
          {error}
        </p>
      ) : topics.length === 0 ? (
        <p className="text-xs text-[var(--ink-3)]">Chưa có lĩnh vực quan tâm.</p>
      ) : (
        <>
          <div
            role="group"
            aria-label="Lĩnh vực quan tâm"
            className="flex flex-wrap gap-2"
          >
            {displayedTopics.map((topic) => {
              const isSelected = selected.includes(topic.name);
              return (
                <button
                  key={topic.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleInterest(topic.name)}
                  className={[
                    "px-3 py-1.5 rounded-full text-xs font-medium border",
                    "transition-[background-color,border-color,color,transform] duration-140 ease-[var(--ease-out)] active:scale-[0.96]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
                    isSelected
                      ? "border-[var(--primary)] bg-[var(--primary-fill)] text-[var(--primary-text)] font-semibold"
                      : "border-[var(--rule-md)] bg-[var(--bg-surface)] text-[var(--ink-2)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]",
                  ].join(" ")}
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
                className="text-xs text-[var(--primary)] hover:underline font-semibold inline-flex items-center gap-1 rounded-[var(--r-xs)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                {showAll ? (
                  <>
                    <Minus size={12} aria-hidden="true" />
                    <span>Thu gọn</span>
                  </>
                ) : (
                  <>
                    <Plus size={12} aria-hidden="true" />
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
