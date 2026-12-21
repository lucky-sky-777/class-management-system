import React from "react";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger" | "info";

interface BadgeProps {
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
  children: React.ReactNode;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-[var(--bg-surface-2)] text-[var(--ink-2)] border-[var(--rule)]",
  accent: "bg-[var(--primary-fill)] text-[var(--primary-text)] border-transparent",
  success: "bg-[var(--green-fill)] text-[var(--green-text)] border-transparent",
  warning: "bg-[var(--amber-fill)] text-[var(--amber-text)] border-transparent",
  danger: "bg-[var(--red-fill)] text-[var(--red-text)] border-transparent",
  info: "bg-[var(--sky-fill)] text-[var(--sky-text)] border-transparent",
};

export const Badge: React.FC<BadgeProps> = ({
  tone = "neutral",
  dot = false,
  className = "",
  children,
}) => (
  <span
    className={[
      "inline-flex items-center gap-1.5 h-[22px] px-2 rounded-full text-[11px] font-medium border whitespace-nowrap shrink-0 leading-none",
      TONE_CLASSES[tone],
      className,
    ].join(" ")}
  >
    {dot ? <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" aria-hidden="true" /> : null}
    {children}
  </span>
);
