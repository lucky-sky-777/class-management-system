import React from "react";
import { Button as LGButton, Icons } from "@/components/lg";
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

const VARIANT_MAP = {
  primary: "accent",
  secondary: "secondary",
  outline: "secondary",
  ghost: "ghost",
  danger: "destructive",
  dangerSolid: "destructive",
} as const;

const SIZE_MAP = {
  xs: "xs",
  sm: "ui",
  md: "ui",
  lg: "md",
  icon: "icon-ui",
  iconSm: "icon-ui",
} as const;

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
      <LGButton
        ref={ref}
        type={type}
        disabled={isDisabled}
        variant={VARIANT_MAP[variant]}
        size={SIZE_MAP[size]}
        className={cn(
          fullWidth && "w-full",
          variant === "danger" &&
            "bg-danger/12 text-danger-text hover:bg-danger/20",
          className,
        )}
        {...props}
      >
        {isLoading ? (
          <>
            <Icons.Refresh size={16} className="animate-spin" />
            {loadingText ? <span>{loadingText}</span> : children}
          </>
        ) : (
          <>
            {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
          </>
        )}
      </LGButton>
    );
  },
);

Button.displayName = "Button";
