import React from "react";
import { Icons } from "@shared/components/icons";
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
    "bg-accent-fill text-accent-ink hover:bg-accent-fill/90",
  secondary:
    "bg-ink/[0.06] text-ink hover:bg-ink/[0.1]",
  outline:
    "bg-surface text-ink shadow-[inset_0_0_0_1px_var(--lg-hairline-strong)] hover:bg-ink/[0.04]",
  ghost:
    "bg-transparent text-ink-2 hover:bg-ink/[0.05] hover:text-ink",
  danger:
    "bg-danger/[0.12] text-danger-text hover:bg-danger/[0.18]",
  dangerSolid:
    "bg-danger-text text-white hover:bg-danger-text/90",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: "h-7 px-2.5 text-ui-callout gap-1.5 rounded-ui-control",
  sm: "h-8 px-3 text-ui-callout gap-1.5 rounded-ui-control",
  md: "h-9 px-3.5 text-ui-body gap-2 rounded-ui-control",
  lg: "h-11 px-5 text-ui-body gap-2 rounded-ui-control",
  icon: "size-8 p-0 rounded-pill",
  iconSm: "size-7 p-0 rounded-pill",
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
          "lg-press lg-hit inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap font-medium transition-colors duration-fast",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
          "disabled:pointer-events-none disabled:opacity-40",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          fullWidth && "w-full",
          className,
        )}
        {...props}
      >
        {isLoading ? (
          <>
            <Icons.Refresh size={size === "xs" ? 13 : 15} className="animate-spin" />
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
