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
    <nav aria-label="Tiến trình đăng ký" className="mb-6 w-full max-w-md">
      <ol className="flex w-full items-start px-2 sm:px-4">
        {STEPS.map((item, idx) => {
          const isCompleted = step > item.id;
          const isCurrent = step === item.id;
          const isActive = step >= item.id;

          return (
            <React.Fragment key={item.id}>
              <li
                aria-current={isCurrent ? "step" : undefined}
                className="flex min-w-16 shrink-0 flex-col items-center"
              >
                <span
                  className={cn(
                    "grid size-8 place-items-center rounded-pill text-ui-subhead tabular-nums transition-colors duration-fast",
                    isCompleted
                      ? "bg-accent-fill text-accent-ink"
                      : isCurrent
                        ? "bg-surface text-accent-strong ring-1 ring-accent-strong"
                        : "border border-hairline-strong bg-surface text-ink-2",
                  )}
                >
                  {isCompleted ? <Icons.Check size={14} strokeWidth={2.2} /> : item.id}
                </span>
                <span
                  className={cn(
                    "mt-2 whitespace-nowrap text-ui-caption",
                    isActive ? "text-ink" : "text-ink-2",
                  )}
                >
                  {item.label}
                </span>
              </li>

              {idx < STEPS.length - 1 && (
                <li aria-hidden="true" className="mt-4 flex-1 px-2">
                  <div
                    className={cn(
                      "h-px transition-colors duration-fast",
                      step > item.id ? "bg-accent-fill" : "bg-hairline-strong",
                    )}
                  />
                </li>
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
};
