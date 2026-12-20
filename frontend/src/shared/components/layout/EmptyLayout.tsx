import React from "react";
import { Link } from "react-router-dom";
import { LinkAdapterProvider } from "@/components/lg";
import { GlobalToast } from "@shared/components/ui/GlobalToast";
import { usePageTitle } from "@shared/hooks/usePageTitle";

interface EmptyLayoutProps {
  children: React.ReactNode;
}

export const EmptyLayout = ({ children }: EmptyLayoutProps) => {
  usePageTitle();

  return (
    <LinkAdapterProvider component={({ href, ...p }) => <Link to={href} {...p} />}>
      <div className="lg-root min-h-dvh bg-canvas-subtle text-ink" data-density="product">
        <main>{children}</main>
        <GlobalToast />
      </div>
    </LinkAdapterProvider>
  );
};
