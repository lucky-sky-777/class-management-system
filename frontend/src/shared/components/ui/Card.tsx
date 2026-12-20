import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
}

export const Card: React.FC<CardProps> = ({
  interactive = false,
  className = "",
  children,
  ...props
}) => (
  <div
    className={[
      "rounded-[var(--r-lg)] border border-[var(--rule)] bg-[var(--bg-surface)]",
      interactive ? "hover-lift" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ")}
    {...props}
  >
    {children}
  </div>
);

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = "",
  children,
  ...props
}) => (
  <div
    className={`flex items-start justify-between gap-3 px-5 py-4 border-b border-[var(--rule)] ${className}`}
    {...props}
  >
    {children}
  </div>
);

export const CardBody: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = "",
  children,
  ...props
}) => (
  <div className={`p-5 ${className}`} {...props}>
    {children}
  </div>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = "",
  children,
  ...props
}) => (
  <div
    className={`flex items-center justify-end gap-2 px-5 py-3.5 border-t border-[var(--rule)] bg-[var(--bg-surface-2)] ${className}`}
    {...props}
  >
    {children}
  </div>
);
