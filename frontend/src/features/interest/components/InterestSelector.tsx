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
      <label className="input-label">LĨNH VỰC QUAN TÂM (chọn nhiều)</label>

      {isLoading ? (
        <p className="text-xs text-ink-3">Đang tải lĩnh vực...</p>
      ) : error ? (
        <p className="text-xs text-red-500">{error}</p>
      ) : topics.length === 0 ? (
        <p className="text-xs text-ink-3">Chưa có lĩnh vực quan tâm.</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-2 pt-1">
            {displayedTopics.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => toggleInterest(topic.name)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  selected.includes(topic.name)
                    ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                    : "border-rule bg-white dark:bg-surface-dark-2 text-ink-2 hover:bg-surface-2"
                }`}
              >
                {topic.name}
              </button>
            ))}
          </div>

          {topics.length > 8 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="text-xs text-[#00a8e8] hover:underline font-medium inline-flex items-center gap-1"
              >
                {showAll ? (
                  <>
                    <Minus size={12} />
                    Thu gọn
                  </>
                ) : (
                  <>
                    <Plus size={12} />
                    Xem thêm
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
