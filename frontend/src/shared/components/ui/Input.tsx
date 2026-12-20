import React, { useId } from "react";
import { ChevronDown } from "lucide-react";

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
    <div className={`flex flex-col gap-1.5 min-w-0 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-semibold text-[var(--ink-2)] flex items-center gap-1 cursor-pointer select-none"
        >
          <span>{label}</span>
          {required && (
            <span className="text-[var(--red)]" aria-hidden="true">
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
        <p id={errorId} role="alert" className="text-xs font-medium text-[var(--red-text)]">
          {error}
        </p>
      ) : helper ? (
        <p id={helperId} className="text-xs text-[var(--ink-3)]">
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
    { leftIcon, rightElement, hasError = false, wrapperClassName = "", className = "", ...props },
    ref,
  ) => {
    return (
      <div
        className={[
          "flex items-center gap-2 min-w-0 rounded-[var(--r-md)] border bg-[var(--bg-surface)] px-3",
          "transition-[border-color,box-shadow,background-color] duration-150 ease-[var(--ease-out)]",
          hasError
            ? "border-[var(--red)] focus-within:ring-2 focus-within:ring-[var(--red)]/20"
            : "border-[var(--rule-md)] focus-within:border-[var(--primary)] focus-within:ring-2 focus-within:ring-[var(--primary)]/15",
          props.disabled ? "opacity-60 bg-[var(--bg-surface-2)] cursor-not-allowed" : "",
          wrapperClassName,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {leftIcon && (
          <span className="shrink-0 text-[var(--ink-3)] inline-flex" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          className={[
            "w-full min-w-0 flex-1 bg-transparent border-0 outline-none py-2.5 text-sm text-[var(--ink-1)] placeholder:text-[var(--ink-3)]",
            "disabled:cursor-not-allowed",
            className,
          ]
            .filter(Boolean)
            .join(" ")}
          {...props}
        />
        {rightElement && <span className="shrink-0 inline-flex items-center">{rightElement}</span>}
      </div>
    );
  },
);
Input.displayName = "Input";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ hasError = false, className = "", ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={[
          "w-full min-w-0 rounded-[var(--r-md)] border bg-[var(--bg-surface)] px-3 py-2.5 text-sm text-[var(--ink-1)] placeholder:text-[var(--ink-3)]",
          "transition-[border-color,box-shadow,background-color] duration-150 ease-[var(--ease-out)] outline-none",
          hasError
            ? "border-[var(--red)] focus:ring-2 focus:ring-[var(--red)]/20"
            : "border-[var(--rule-md)] focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15",
          "disabled:opacity-60 disabled:bg-[var(--bg-surface-2)] disabled:cursor-not-allowed",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
  wrapperClassName?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ hasError = false, wrapperClassName = "", className = "", children, ...props }, ref) => {
    return (
      <div className={`relative min-w-0 ${wrapperClassName}`}>
        <select
          ref={ref}
          className={[
            "w-full min-w-0 appearance-none rounded-[var(--r-md)] border bg-[var(--bg-surface)] pl-3 pr-9 py-2.5 text-sm text-[var(--ink-1)]",
            "transition-[border-color,box-shadow,background-color] duration-150 ease-[var(--ease-out)] outline-none cursor-pointer",
            hasError
              ? "border-[var(--red)] focus:ring-2 focus:ring-[var(--red)]/20"
              : "border-[var(--rule-md)] focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15",
            "disabled:opacity-60 disabled:bg-[var(--bg-surface-2)] disabled:cursor-not-allowed",
            className,
          ]
            .filter(Boolean)
            .join(" ")}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-3)]"
        />
      </div>
    );
  },
);
Select.displayName = "Select";
