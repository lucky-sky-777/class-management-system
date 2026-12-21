import React, { useId } from "react";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";

interface FormFieldProps {
  label?: React.ReactNode;
  htmlFor?: string;
  required?: boolean;
  helper?: React.ReactNode;
  error?: React.ReactNode;
  className?: string;
  children:
    | React.ReactNode
    | ((fieldProps: {
        id: string;
        "aria-invalid"?: boolean;
        "aria-describedby"?: string;
      }) => React.ReactNode);
}

export function FormField({
  label,
  htmlFor,
  required,
  helper,
  error,
  className = "",
  children,
}: FormFieldProps) {
  const generatedId = useId();
  const id = htmlFor ?? generatedId;
  const helperId = helper ? `${id}-helper` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, helperId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      {label && (
        <label
          htmlFor={id}
          className="flex cursor-pointer select-none items-center gap-1 text-xs font-medium text-ink-2"
        >
          <span>{label}</span>
          {required && (
            <span className="text-danger-text" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {typeof children === "function"
        ? children({
            id,
            "aria-invalid": error ? true : undefined,
            "aria-describedby": describedBy,
          })
        : children}
      {error ? (
        <p id={errorId} role="alert" className="text-xs text-danger-text">
          {error}
        </p>
      ) : helper ? (
        <p id={helperId} className="text-xs text-ink-3">
          {helper}
        </p>
      ) : null}
    </div>
  );
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  hasError?: boolean;
  wrapperClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      leftIcon,
      rightElement,
      hasError = false,
      wrapperClassName = "",
      className = "",
      ...props
    },
    ref,
  ) => {
    return (
      <div
        className={cn(
          "cm-input-touch flex h-9 w-full min-w-0 items-center gap-2 rounded-lg border bg-surface px-3 text-sm text-ink",
          "transition-colors duration-fast",
          hasError
            ? "border-danger focus-within:border-danger-text focus-within:ring-2 focus-within:ring-danger/20"
            : "border-hairline-strong hover:border-ink-4 focus-within:border-accent-strong focus-within:ring-2 focus-within:ring-accent/15",
          props.disabled && "cursor-not-allowed bg-surface-2 opacity-60",
          wrapperClassName,
        )}
      >
        {leftIcon && (
          <span className="inline-flex shrink-0 text-ink-3" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent text-inherit outline-none placeholder:text-ink-4 disabled:cursor-not-allowed",
            className,
          )}
          {...props}
        />
        {rightElement && (
          <span className="inline-flex shrink-0 items-center">{rightElement}</span>
        )}
      </div>
    );
  },
);
Input.displayName = "Input";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ hasError = false, className = "", ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "min-h-24 w-full min-w-0 rounded-lg border bg-surface px-3 py-2 text-sm text-ink outline-none placeholder:text-ink-4",
          "transition-colors duration-fast",
          hasError
            ? "border-danger focus:border-danger-text focus:ring-2 focus:ring-danger/20"
            : "border-hairline-strong hover:border-ink-4 focus:border-accent-strong focus:ring-2 focus:ring-accent/15",
          "disabled:cursor-not-allowed disabled:bg-surface-2 disabled:opacity-60",
          className,
        )}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
  wrapperClassName?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    { hasError = false, wrapperClassName = "", className = "", children, ...props },
    ref,
  ) => {
    return (
      <div
        className={cn(
          "cm-input-touch relative flex h-9 w-full min-w-0 items-center rounded-lg border bg-surface text-sm text-ink",
          "transition-colors duration-fast",
          hasError
            ? "border-danger focus-within:border-danger-text focus-within:ring-2 focus-within:ring-danger/20"
            : "border-hairline-strong hover:border-ink-4 focus-within:border-accent-strong focus-within:ring-2 focus-within:ring-accent/15",
          props.disabled && "cursor-not-allowed bg-surface-2 opacity-60",
          wrapperClassName,
        )}
      >
        <select
          ref={ref}
          className={cn(
            "h-full min-w-0 flex-1 cursor-pointer appearance-none bg-transparent pl-3 pr-8 text-inherit outline-none disabled:cursor-not-allowed",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <Icons.ChevronDown
          size={14}
          className="pointer-events-none absolute right-2.5 text-ink-3"
        />
      </div>
    );
  },
);
Select.displayName = "Select";
