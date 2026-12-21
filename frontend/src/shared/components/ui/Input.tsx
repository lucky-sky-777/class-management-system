import React, { useId } from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helper?: string;
  error?: string;
  leadingIcon?: React.ReactNode;
  trailingSlot?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helper,
      error,
      leadingIcon,
      trailingSlot,
      className = "",
      id,
      ...props
    },
    ref,
  ) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const errorId = `${inputId}-error`;

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label ? (
          <label
            htmlFor={inputId}
            className="text-[13px] font-medium text-[var(--ink-1)]"
          >
            {label}
          </label>
        ) : null}
        <div
          className={[
            "flex items-center gap-2 min-h-[40px] px-3 rounded-[10px] bg-[var(--bg-surface)] border transition-[border-color,box-shadow] duration-150",
            error
              ? "border-[var(--red)] focus-within:shadow-[0_0_0_3px_var(--red-fill)]"
              : "border-[var(--rule-md)] focus-within:border-[var(--primary-text)] focus-within:shadow-[0_0_0_3px_var(--primary-fill)]",
          ].join(" ")}
        >
          {leadingIcon ? (
            <span className="text-[var(--ink-3)] shrink-0" aria-hidden="true">
              {leadingIcon}
            </span>
          ) : null}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className={`w-full min-w-0 bg-transparent text-base sm:text-sm text-[var(--ink-1)] placeholder:text-[var(--ink-4)] outline-none py-2 ${className}`}
            {...props}
          />
          {trailingSlot ? (
            <span className="shrink-0 flex items-center">{trailingSlot}</span>
          ) : null}
        </div>
        {error ? (
          <p id={errorId} role="alert" className="text-xs text-[var(--red-text)]">
            {error}
          </p>
        ) : helper ? (
          <p className="text-xs text-[var(--ink-3)]">{helper}</p>
        ) : null}
      </div>
    );
  },
);
Input.displayName = "Input";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className = "", id, ...props }, ref) => {
    const autoId = useId();
    const inputId = id ?? autoId;

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label ? (
          <label
            htmlFor={inputId}
            className="text-[13px] font-medium text-[var(--ink-1)]"
          >
            {label}
          </label>
        ) : null}
        <textarea
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          className={[
            "w-full min-w-0 px-3 py-2.5 rounded-[10px] bg-[var(--bg-surface)] text-base sm:text-sm text-[var(--ink-1)] placeholder:text-[var(--ink-4)] border outline-none resize-none transition-[border-color,box-shadow] duration-150",
            error
              ? "border-[var(--red)] focus:shadow-[0_0_0_3px_var(--red-fill)]"
              : "border-[var(--rule-md)] focus:border-[var(--primary-text)] focus:shadow-[0_0_0_3px_var(--primary-fill)]",
            className,
          ].join(" ")}
          {...props}
        />
        {error ? (
          <p role="alert" className="text-xs text-[var(--red-text)]">
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);
Textarea.displayName = "Textarea";
