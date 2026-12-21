import React from "react";

export type ButtonVariant =
  | "primary"
  | "accent"
  | "secondary"
  | "ghost"
  | "danger";
export type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--ink-1)] text-[var(--canvas)] hover:opacity-90 border-transparent",
  accent:
    "bg-[var(--primary)] text-[var(--accent-ink)] hover:bg-[var(--primary-hover)] border-transparent",
  secondary:
    "bg-[var(--bg-surface)] text-[var(--ink-1)] border-[var(--rule-md)] hover:bg-[var(--bg-surface-2)]",
  ghost:
    "bg-transparent text-[var(--ink-2)] border-transparent hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]",
  danger:
    "bg-[var(--red)] text-white border-transparent hover:opacity-90",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: "h-7 px-2.5 text-xs rounded-full gap-1",
  sm: "h-8 px-3 text-[13px] rounded-full gap-1.5",
  md: "h-9 px-4 text-sm rounded-full gap-2",
  lg: "h-11 px-5 text-sm rounded-full gap-2",
  icon: "h-9 w-9 p-0 rounded-full",
};

export const Button: React.FC<ButtonProps> = ({
  variant = "secondary",
  size = "md",
  isLoading = false,
  disabled,
  type = "button",
  className = "",
  children,
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={[
        "inline-flex items-center justify-center font-medium border whitespace-nowrap select-none cursor-pointer shrink-0",
        "transition-[transform,background-color,border-color,color,opacity] duration-150 ease-[var(--ease-out)]",
        "active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100",
        "focus-visible:outline-2 focus-visible:outline-[var(--primary-text)] focus-visible:outline-offset-2",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </button>
  );
};
