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
  primary: "bg-accent-soft text-accent-text",
  info: "bg-info-soft text-info-text",
  success: "bg-success-soft text-success-text",
  warning: "bg-warning-soft text-warning-text",
  danger: "bg-danger-soft text-danger-text",
  honor: "bg-surface-subtle text-ink",
  neutral: "bg-surface-subtle text-ink-2",
};

const DOT_CLASSES: Record<BadgeVariant, string> = {
  primary: "bg-accent",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  honor: "bg-ink-2",
  neutral: "bg-ink-3",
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
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full font-medium leading-none",
        size === "sm" ? "px-2 py-1 text-[11px]" : "px-2.5 py-1 text-xs",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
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
