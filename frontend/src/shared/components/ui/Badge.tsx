import React from "react";
import { Badge as LGBadge, type Tone } from "@/components/lg";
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

const TONE_MAP: Record<BadgeVariant, Tone> = {
  primary: "info",
  info: "info",
  success: "success",
  warning: "warning",
  danger: "danger",
  honor: "neutral",
  neutral: "neutral",
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "neutral",
  dot = false,
  className = "",
}) => {
  return (
    <LGBadge tone={TONE_MAP[variant]} dot={dot} className={cn(className)}>
      {children}
    </LGBadge>
  );
};
