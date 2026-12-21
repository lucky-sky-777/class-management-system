import React from "react";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";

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
    "bg-accent-fill text-accent-ink hover:bg-accent-hover shadow-elev-1 border border-transparent",
  secondary:
    "bg-surface-2 text-ink hover:bg-surface-3 border border-hairline",
  outline:
    "bg-surface text-ink hover:bg-surface-2 border border-hairline-strong",
  ghost:
    "bg-transparent text-ink-2 hover:bg-surface-2 hover:text-ink border border-transparent",
  danger:
    "bg-danger/10 text-danger-text hover:bg-danger/15 border border-danger/20",
  dangerSolid:
    "bg-danger-text text-white hover:opacity-90 border border-transparent shadow-elev-1",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: "h-7 px-2.5 text-xs gap-1.5 rounded-lg",
  sm: "h-8 px-3 text-xs gap-1.5 rounded-lg",
  md: "h-9 px-3.5 text-sm gap-2 rounded-lg",
  lg: "h-10 px-4 text-sm gap-2 rounded-lg",
  icon: "size-9 p-0 rounded-lg",
  iconSm: "size-8 p-0 rounded-lg",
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
        className={cn(
          "inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap font-medium",
          "transition-colors duration-fast active:scale-[0.98]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
          "disabled:pointer-events-none disabled:opacity-50",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          fullWidth && "w-full",
          className,
        )}
        {...props}
      >
        {isLoading ? (
          <>
            <Icons.Refresh size={15} className="shrink-0 animate-spin" />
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
