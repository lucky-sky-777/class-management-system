import React from "react";

export type BadgeTone =
  | "neutral"
  | "accent"
  | "success"
  | "warning"
  | "danger";

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
  mono?: boolean;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:
    "bg-[var(--bg-surface-2)] text-[var(--ink-2)] border-[var(--rule)]",
  accent:
    "bg-[var(--accent-subtle)] text-[var(--accent-text)] border-[var(--primary-border)]",
  success:
    "bg-[var(--green-fill)] text-[var(--green-text)] border-[var(--green-border)]",
  warning:
    "bg-[var(--amber-fill)] text-[var(--amber-text)] border-[var(--amber-border)]",
  danger:
    "bg-[var(--red-fill)] text-[var(--red-text)] border-[var(--red-border)]",
};

export const Badge: React.FC<BadgeProps> = ({
  tone = "neutral",
  children,
  className = "",
  mono = false,
}) => (
  <span
    className={`inline-flex items-center gap-1 h-5 px-2 rounded-full border text-[11px] font-medium leading-none whitespace-nowrap ${
      mono ? "font-mono" : ""
    } ${TONE_CLASSES[tone]} ${className}`}
  >
    {children}
  </span>
);
