import React from "react";
import { usePageTitle } from "@shared/hooks/usePageTitle";

interface EmptyLayoutProps {
  children: React.ReactNode;
}

export const EmptyLayout = ({ children }: EmptyLayoutProps) => {
  usePageTitle();

  return (
    <div
      data-density="product"
      className="lg-root min-h-dvh bg-canvas text-ink antialiased"
    >
      <main>{children}</main>
    </div>
  );
};
