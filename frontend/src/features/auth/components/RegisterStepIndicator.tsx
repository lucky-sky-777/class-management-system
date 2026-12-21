import React from "react";
import * as Icons from "@/components/lg/icons";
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
      <ol className="flex w-full items-center">
        {STEPS.map((item, idx) => {
          const isCompleted = step > item.id;
          const isCurrent = step === item.id;
          const isActive = step >= item.id;

          return (
            <React.Fragment key={item.id}>
              <li
                aria-current={isCurrent ? "step" : undefined}
                className="flex shrink-0 items-center gap-2"
              >
                <span
                  className={cn(
                    "grid size-7 place-items-center rounded-full text-xs font-semibold tabular-nums transition-colors duration-fast",
                    isCompleted
                      ? "bg-accent-fill text-accent-ink"
                      : isCurrent
                        ? "border-2 border-accent-strong bg-surface text-accent-strong"
                        : "border border-hairline-strong bg-surface text-ink-3",
                  )}
                >
                  {isCompleted ? <Icons.Check size={13} strokeWidth={2.2} /> : item.id}
                </span>
                <span
                  className={cn(
                    "whitespace-nowrap text-xs font-medium",
                    isActive ? "text-ink" : "text-ink-3",
                  )}
                >
                  {item.label}
                </span>
              </li>

              {idx < STEPS.length - 1 && (
                <li aria-hidden="true" className="mx-3 flex-1">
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
