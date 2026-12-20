import React from "react";
import { Loader2 } from "lucide-react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "dangerSolid";

export type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon" | "iconSm";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  loadingText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--primary-solid)] text-white border border-[var(--primary-solid)] hover:bg-[var(--primary-solid-hover)] hover:border-[var(--primary-solid-hover)] shadow-[var(--shadow-xs)]",
  secondary:
    "bg-[var(--bg-surface-2)] text-[var(--ink-1)] border border-[var(--rule)] hover:bg-[var(--bg-surface-3)]",
  outline:
    "bg-[var(--bg-surface)] text-[var(--ink-1)] border border-[var(--rule-md)] hover:bg-[var(--bg-surface-2)]",
  ghost:
    "bg-transparent text-[var(--ink-2)] border border-transparent hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]",
  danger:
    "bg-[var(--red-fill)] text-[var(--red-text)] border border-[var(--red-border)] hover:brightness-95 dark:hover:brightness-110",
  dangerSolid:
    "bg-[var(--red)] text-white border border-[var(--red)] hover:opacity-90 shadow-[var(--shadow-xs)]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: "h-7 px-2.5 text-xs gap-1 rounded-[var(--r-sm)]",
  sm: "h-8 px-3 text-xs gap-1.5 rounded-[var(--r-sm)]",
  md: "h-9 px-4 text-sm gap-2 rounded-[var(--r-md)]",
  lg: "h-11 px-5 text-sm gap-2 rounded-[var(--r-md)]",
  icon: "h-9 w-9 p-0 rounded-[var(--r-md)]",
  iconSm: "h-8 w-8 p-0 rounded-[var(--r-sm)]",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = "primary",
      size = "md",
      isLoading = false,
      loadingText,
      leftIcon,
      rightIcon,
      fullWidth = false,
      type = "button",
      disabled,
      className = "",
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={[
          "inline-flex items-center justify-center font-semibold leading-none whitespace-nowrap select-none shrink-0",
          "transition-[transform,background-color,border-color,color,opacity] duration-150 ease-[var(--ease-out)]",
          "active:scale-[0.97] disabled:opacity-55 disabled:cursor-not-allowed disabled:active:scale-100",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)]",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          fullWidth ? "w-full" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
            {loadingText ? <span>{loadingText}</span> : children}
          </>
        ) : (
          <>
            {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  },
);

Button.displayName = "Button";
