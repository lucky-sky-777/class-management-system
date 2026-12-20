import React, { useId } from "react";
import { Icons } from "@shared/components/icons";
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
          className="flex cursor-pointer select-none items-center gap-1 text-[13px] font-medium text-ink"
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
        <p id={helperId} className="text-xs text-ink-2">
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
          "flex h-9 w-full min-w-0 items-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm text-ink shadow-xs transition-colors duration-150",
          "hover:border-border-strong",
          "focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20",
          hasError &&
            "border-danger hover:border-danger focus-within:border-danger focus-within:ring-danger/20",
          props.disabled && "cursor-not-allowed bg-surface-subtle opacity-60",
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
            "h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-3 disabled:cursor-not-allowed",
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

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
  autoFocus?: boolean;
  shortcut?: string;
  onClear?: () => void;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = "Tìm kiếm…",
  className = "",
  ariaLabel,
  autoFocus,
  shortcut,
  onClear,
}) => {
  return (
    <div
      className={cn(
        "flex h-9 w-full min-w-0 items-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm text-ink shadow-xs transition-colors duration-150",
        "hover:border-border-strong focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20",
        className,
      )}
    >
      <Icons.Search size={16} className="shrink-0 text-ink-3" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel || placeholder}
        autoFocus={autoFocus}
        className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-3 [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          onClick={() => {
            onChange("");
            onClear?.();
          }}
          aria-label="Xóa từ khóa tìm kiếm"
          className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-ink-3 hover:bg-surface-subtle hover:text-ink"
        >
          <Icons.X size={14} />
        </button>
      ) : shortcut ? (
        <kbd className="hidden shrink-0 rounded border border-border bg-surface-subtle px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink-2 sm:inline-block">
          {shortcut}
        </kbd>
      ) : null}
    </div>
  );
};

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
          "min-h-24 w-full min-w-0 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink shadow-xs outline-none placeholder:text-ink-3",
          "transition-colors duration-150 hover:border-border-strong",
          "focus:border-accent focus:ring-2 focus:ring-accent/20",
          hasError &&
            "border-danger focus:border-danger focus:ring-danger/20",
          "disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:opacity-60",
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
          "relative flex h-9 w-full min-w-0 items-center rounded-lg border border-border bg-surface pr-8 pl-3 text-sm text-ink shadow-xs transition-colors duration-150",
          "hover:border-border-strong focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20",
          hasError && "border-danger",
          props.disabled && "cursor-not-allowed bg-surface-subtle opacity-60",
          wrapperClassName,
        )}
      >
        <select
          ref={ref}
          className={cn(
            "h-full min-w-0 flex-1 cursor-pointer appearance-none bg-transparent text-sm text-ink outline-none disabled:cursor-not-allowed",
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

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({
  checked,
  onChange,
  label,
  disabled = false,
  className = "",
}) => {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex items-start gap-3 select-none",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
        className,
      )}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-[5px] border transition-colors duration-150",
          "peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface",
          checked
            ? "border-accent bg-accent text-accent-ink"
            : "border-border-strong bg-surface text-transparent",
        )}
      >
        <Icons.Check size={12} strokeWidth={2.75} />
      </span>
      {label && <span className="min-w-0 flex-1 text-sm text-ink">{label}</span>}
    </label>
  );
};
