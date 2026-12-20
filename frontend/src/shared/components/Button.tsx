import React from "react";
import { Button as LGButton, type ButtonProps as LGButtonProps } from "@/components/lg";

/**
 * Reusable Button component located in @shared/components
 */
export const Button: React.FC<LGButtonProps> = ({ variant = "accent", size = "ui", ...props }) => {
  return <LGButton variant={variant} size={size} {...props} />;
};
