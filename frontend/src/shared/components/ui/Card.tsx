import React from "react";
import { UICard } from "@/components/lg";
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
  <UICard
    as="div"
    padded={false}
    className={cn(
      "overflow-hidden",
      interactive &&
        "transition-shadow duration-fast ease-lg-out hover:shadow-elev-2",
      className,
    )}
    {...props}
  >
    {children}
  </UICard>
);

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = "",
  children,
  ...props
}) => (
  <div
    className={cn(
      "flex items-start justify-between gap-3 border-b border-hairline px-card-ui py-4",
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
  <div className={cn("p-card-ui", className)} {...props}>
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
      "flex items-center justify-end gap-2 border-t border-hairline bg-surface-2 px-card-ui py-3",
      className,
    )}
    {...props}
  >
    {children}
  </div>
);
