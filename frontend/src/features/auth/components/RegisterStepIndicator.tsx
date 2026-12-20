import React from "react";
import { Check } from "lucide-react";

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
    <nav aria-label="Tiến trình đăng ký" className="w-full max-w-[460px] mb-6">
      <ol className="flex items-start w-full px-2 sm:px-4">
        {STEPS.map((item, idx) => {
          const isCompleted = step > item.id;
          const isCurrent = step === item.id;
          const isActive = step >= item.id;

          return (
            <React.Fragment key={item.id}>
              <li
                aria-current={isCurrent ? "step" : undefined}
                className="flex flex-col items-center shrink-0 min-w-[68px]"
              >
                <span
                  className={[
                    "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold tabular-nums border-2",
                    "transition-[background-color,border-color,color] duration-200 ease-[var(--ease-out)]",
                    isCompleted
                      ? "bg-[var(--primary-solid)] border-[var(--primary-solid)] text-white"
                      : isCurrent
                        ? "bg-[var(--bg-surface)] border-[var(--primary)] text-[var(--primary)] ring-4 ring-[var(--primary-fill)]"
                        : "bg-[var(--bg-surface)] border-[var(--rule-md)] text-[var(--ink-3)]",
                  ].join(" ")}
                >
                  {isCompleted ? (
                    <Check size={15} strokeWidth={2.5} aria-hidden="true" />
                  ) : (
                    item.id
                  )}
                </span>
                <span
                  className={`text-xs mt-2 font-semibold whitespace-nowrap ${
                    isActive ? "text-[var(--ink-1)]" : "text-[var(--ink-3)]"
                  }`}
                >
                  {item.label}
                </span>
              </li>

              {idx < STEPS.length - 1 && (
                <li aria-hidden="true" className="flex-1 mt-[15px]">
                  <div
                    className={`h-0.5 rounded-full transition-colors duration-200 ${
                      step > item.id ? "bg-[var(--primary-solid)]" : "bg-[var(--rule-md)]"
                    }`}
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
