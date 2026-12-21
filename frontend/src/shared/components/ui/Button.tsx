import React from "react";
import { Icons } from "@/components/lg";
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
    "bg-accent-fill text-accent-ink hover:opacity-92 border border-transparent",
  secondary:
    "bg-surface-2 text-ink hover:bg-surface-3 border border-hairline",
  outline:
    "bg-surface text-ink hover:bg-surface-2 border border-hairline-strong",
  ghost:
    "bg-transparent text-ink-2 hover:bg-surface-2 hover:text-ink border border-transparent",
  danger:
    "bg-danger/10 text-danger-text hover:bg-danger/18 border border-transparent",
  dangerSolid:
    "bg-danger-text text-canvas hover:opacity-92 border border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: "h-7 px-2.5 text-ui-caption gap-1.5",
  sm: "h-8 px-3 text-ui-callout gap-1.5",
  md: "h-9 px-3.5 text-ui-callout gap-2",
  lg: "h-10 px-4 text-ui-body gap-2",
  icon: "size-9 p-0",
  iconSm: "size-8 p-0",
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
          "inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap rounded-ui-control font-medium transition-[background-color,color,opacity,border-color] duration-fast ease-lg-out",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
          "disabled:cursor-not-allowed disabled:opacity-50",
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
            {leftIcon && (
              <span className="inline-flex shrink-0">{leftIcon}</span>
            )}
            {children}
            {rightIcon && (
              <span className="inline-flex shrink-0">{rightIcon}</span>
            )}
          </>
        )}
      </button>
    );
  },
);

Button.displayName = "Button";
