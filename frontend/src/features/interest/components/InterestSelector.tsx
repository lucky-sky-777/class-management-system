import { useState } from "react";
import { Button, Icons } from "@/components/lg";
import { useTopics } from "../hook/useTopics";
import { cn } from "@/lib/cn";

interface InterestSelectorProps {
  selected: string[];
  onChange: (selected: string[]) => void;
}

export const InterestSelector = ({ selected, onChange }: InterestSelectorProps) => {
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
      <span className="text-ui-subhead text-ink-2">Lĩnh vực quan tâm (chọn nhiều)</span>

      {isLoading ? (
        <p className="text-ui-callout text-ink-2">Đang tải lĩnh vực...</p>
      ) : error ? (
        <p className="text-ui-callout text-danger-text">{error}</p>
      ) : topics.length === 0 ? (
        <p className="text-ui-callout text-ink-2">Chưa có lĩnh vực quan tâm.</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {displayedTopics.map((topic) => {
              const isSelected = selected.includes(topic.name);
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => toggleInterest(topic.name)}
                  className={cn(
                    "lg-press inline-flex h-7 items-center rounded-pill px-3 text-ui-subhead transition-colors",
                    isSelected
                      ? "bg-accent-fill text-accent-ink"
                      : "border border-hairline-strong bg-surface-2 text-ink-2 hover:text-ink",
                  )}
                >
                  {topic.name}
                </button>
              );
            })}
          </div>

          {topics.length > 8 && (
            <div className="flex justify-end">
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setShowAll((prev) => !prev)}
              >
                {showAll ? (
                  <>
                    <Icons.Minus size={14} />
                    Thu gọn
                  </>
                ) : (
                  <>
                    <Icons.Plus size={14} />
                    Xem thêm
                  </>
                )}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
