import React from "react";
import { Link } from "react-router-dom";
import { LinkAdapterProvider, type LinkAdapter } from "@/components/lg";
import { usePageTitle } from "@shared/hooks/usePageTitle";

const RouterLink: LinkAdapter = ({ href, ...props }) => <Link to={href} {...props} />;

interface EmptyLayoutProps {
  children: React.ReactNode;
}

export const EmptyLayout = ({ children }: EmptyLayoutProps) => {
  usePageTitle();

  return (
    <LinkAdapterProvider component={RouterLink}>
      <div
        className="lg-root min-h-dvh bg-canvas-subtle text-ink"
        data-density="product"
      >
        <main>{children}</main>
      </div>
    </LinkAdapterProvider>
  );
};
