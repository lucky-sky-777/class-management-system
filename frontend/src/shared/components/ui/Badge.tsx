import React from "react";

export type BadgeVariant =
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "honor"
  | "info"
  | "neutral";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
  size?: "sm" | "md";
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  primary: "bg-[var(--primary-fill)] text-[var(--primary-text)] border-[var(--primary-border)]",
  success: "bg-[var(--green-fill)] text-[var(--green-text)] border-[var(--green-border)]",
  warning: "bg-[var(--amber-fill)] text-[var(--amber-text)] border-[var(--amber-border)]",
  danger: "bg-[var(--red-fill)] text-[var(--red-text)] border-[var(--red-border)]",
  honor: "bg-[var(--violet-fill)] text-[var(--violet-text)] border-[var(--violet-border)]",
  info: "bg-[var(--sky-fill)] text-[var(--sky-text)] border-[var(--sky-border)]",
  neutral: "bg-[var(--bg-surface-2)] text-[var(--ink-2)] border-[var(--rule-md)]",
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "neutral",
  dot = false,
  size = "sm",
  className = "",
  ...props
}) => {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap shrink-0 leading-none",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
        VARIANT_CLASSES[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {dot && (
        <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" aria-hidden="true" />
      )}
      {children}
    </span>
  );
};
