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
  primary: "bg-info/[0.12] text-info-text",
  info: "bg-info/[0.12] text-info-text",
  success: "bg-success/[0.12] text-success-text",
  warning: "bg-warning/[0.14] text-warning-text",
  danger: "bg-danger/[0.12] text-danger-text",
  honor: "bg-ink/[0.07] text-ink",
  neutral: "bg-ink/[0.055] text-ink-2",
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "neutral",
  dot = true,
  size = "sm",
  className = "",
  ...props
}) => {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-ui-control font-medium leading-none",
        size === "sm" ? "h-[22px] px-2 text-ui-caption" : "h-6 px-2.5 text-ui-subhead",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          aria-hidden="true"
          className="size-1.5 shrink-0 rounded-full bg-current"
        />
      )}
      {children}
    </span>
  );
};
