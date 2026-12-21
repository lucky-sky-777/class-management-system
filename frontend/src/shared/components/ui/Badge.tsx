import React from "react";
import { cn } from "@/lib/cn";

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
  primary: "bg-accent/10 text-accent-strong border-accent/20",
  info: "bg-info/10 text-info-text border-info/20",
  success: "bg-success/10 text-success-text border-success/20",
  warning: "bg-warning/10 text-warning-text border-warning/20",
  danger: "bg-danger/10 text-danger-text border-danger/20",
  honor: "bg-surface-2 text-ink border-hairline-strong",
  neutral: "bg-surface-2 text-ink-2 border-hairline",
};

const DOT_CLASSES: Record<BadgeVariant, string> = {
  primary: "bg-accent-strong",
  info: "bg-info-text",
  success: "bg-success-text",
  warning: "bg-warning-text",
  danger: "bg-danger-text",
  honor: "bg-ink-2",
  neutral: "bg-ink-3",
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "neutral",
  dot = false,
  size = "sm",
  className = "",
  ...rest
}) => {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border font-medium leading-none",
        size === "sm" ? "px-2 py-1 text-[11px]" : "px-2.5 py-1 text-xs",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...rest}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn("size-1.5 shrink-0 rounded-full", DOT_CLASSES[variant])}
        />
      )}
      {children}
    </span>
  );
};
