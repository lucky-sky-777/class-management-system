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
    <div className="flex flex-col gap-1.5">
      <span className="label-ui mb-0">Lĩnh vực quan tâm (chọn nhiều)</span>

      {isLoading ? (
        <p className="text-[12px] text-[var(--ink-3)]">Đang tải lĩnh vực...</p>
      ) : error ? (
        <p className="text-[12px] text-[var(--red-text)]">{error}</p>
      ) : topics.length === 0 ? (
        <p className="text-[12px] text-[var(--ink-3)]">Chưa có lĩnh vực quan tâm.</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {displayedTopics.map((topic) => {
              const isSelected = selected.includes(topic.name);
              return (
                <button
                  key={topic.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleInterest(topic.name)}
                  className={`px-3 py-1.5 rounded-[8px] text-[12px] font-medium border transition-colors ${
                    isSelected
                      ? "border-transparent bg-[var(--accent-fill)] text-white"
                      : "border-[var(--rule-md)] bg-[var(--bg-surface)] text-[var(--ink-2)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]"
                  }`}
                >
                  {topic.name}
                </button>
              );
            })}
          </div>

          {topics.length > 8 ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="text-[12px] text-[var(--accent-text)] hover:underline font-medium inline-flex items-center gap-1"
              >
                {showAll ? (
                  <>
                    <Minus size={12} aria-hidden="true" />
                    <span>Thu gọn</span>
                  </>
                ) : (
                  <>
                    <Plus size={12} aria-hidden="true" />
                    <span>Xem thêm</span>
                  </>
                )}
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
};
