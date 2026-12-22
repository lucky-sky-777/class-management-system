import type { ReactNode } from "react";
import { Outlet } from "react-router-dom";
import { usePageTitle } from "@shared/hooks/usePageTitle";

interface EmptyLayoutProps {
  children?: ReactNode;
  title?: string;
}

export const EmptyLayout = ({ children, title }: EmptyLayoutProps) => {
  usePageTitle(title);

  return (
    <div
      data-density="product"
      className="lg-root min-h-dvh bg-canvas text-ink antialiased"
    >
      <main>{children ?? <Outlet />}</main>
    </div>
  );
};
