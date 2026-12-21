import React from "react";
import { Icons } from "@/components/lg";
import { cn } from "@/lib/cn";

interface RegisterStepIndicatorProps {
  step: 1 | 2 | 3;
}

const STEPS: Array<{ id: 1 | 2 | 3; label: string }> = [
  { id: 1, label: "Tài khoản" },
  { id: 2, label: "Cơ bản" },
  { id: 3, label: "Học tập" },
];

export const RegisterStepIndicator: React.FC<RegisterStepIndicatorProps> = ({
  step,
}) => {
  return (
    <nav aria-label="Tiến trình đăng ký" className="w-full">
      <ol className="grid grid-cols-3 gap-2">
        {STEPS.map((item) => {
          const isCompleted = step > item.id;
          const isCurrent = step === item.id;

          return (
            <li
              key={item.id}
              aria-current={isCurrent ? "step" : undefined}
              className="space-y-2"
            >
              <div
                className={cn(
                  "h-1 rounded-pill transition-colors duration-fast",
                  isCompleted || isCurrent ? "bg-accent-fill" : "bg-surface-3",
                )}
              />
              <div className="flex items-center gap-1.5 text-ui-caption">
                {isCompleted ? (
                  <Icons.Check size={12} className="shrink-0 text-accent-strong" />
                ) : (
                  <span
                    className={cn(
                      "tabular-nums",
                      isCurrent ? "font-semibold text-accent-strong" : "text-ink-3",
                    )}
                  >
                    {item.id}.
                  </span>
                )}
                <span
                  className={cn(
                    "truncate",
                    isCurrent
                      ? "font-semibold text-ink"
                      : isCompleted
                        ? "text-ink-2"
                        : "text-ink-3",
                  )}
                >
                  {item.label}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
