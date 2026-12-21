import React from "react";

interface RegisterStepIndicatorProps {
  step: 1 | 2 | 3;
}

const LABELS: Record<1 | 2 | 3, string> = {
  1: "Tài khoản",
  2: "Cá nhân",
  3: "Học tập",
};

export const RegisterStepIndicator: React.FC<RegisterStepIndicatorProps> = ({
  step,
}) => (
  <ol
    aria-label="Tiến trình đăng ký"
    className="flex items-center gap-2 text-[12px] font-medium"
  >
    {([1, 2, 3] as const).map((n) => {
      const done = step > n;
      const active = step === n;
      return (
        <li key={n} className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full border transition-colors ${
              active
                ? "bg-[var(--ink-1)] text-[var(--bg-surface)] border-[var(--ink-1)]"
                : done
                  ? "bg-[var(--accent-subtle)] text-[var(--accent-text)] border-[var(--primary-border)]"
                  : "bg-[var(--bg-surface)] text-[var(--ink-3)] border-[var(--rule)]"
            }`}
          >
            <span className="tabular-nums">{n}</span>
            <span>{LABELS[n]}</span>
          </span>
          {n < 3 ? (
            <span
              aria-hidden="true"
              className={`w-4 h-px ${
                step > n ? "bg-[var(--accent)]" : "bg-[var(--rule-md)]"
              }`}
            />
          ) : null}
        </li>
      );
    })}
  </ol>
);
