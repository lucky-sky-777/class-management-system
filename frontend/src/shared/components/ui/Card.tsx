import React from "react";
import { cn } from "@/lib/cn";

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
    className={cn(
      "overflow-hidden rounded-[10px] border border-hairline bg-surface shadow-elev-1",
      interactive &&
        "transition-colors duration-fast hover:border-hairline-strong hover:shadow-elev-2",
      className,
    )}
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
    className={cn(
      "flex items-start justify-between gap-3 border-b border-hairline px-5 py-3.5",
      className,
    )}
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
  <div className={cn("p-5", className)} {...props}>
    {children}
  </div>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = "",
  children,
  ...props
}) => (
  <div
    className={cn(
      "flex items-center justify-end gap-2 border-t border-hairline bg-surface-2/60 px-5 py-3",
      className,
    )}
    {...props}
  >
    {children}
  </div>
);
