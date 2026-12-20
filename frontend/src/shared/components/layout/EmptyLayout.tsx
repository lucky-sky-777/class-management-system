import React from "react";
import { usePageTitle } from "@shared/hooks/usePageTitle";

interface EmptyLayoutProps {
  children: React.ReactNode;
}

export const EmptyLayout = ({ children }: EmptyLayoutProps) => {
  usePageTitle();

  return (
    <main className="min-h-screen min-h-dvh bg-[var(--bg-paper)] text-[var(--ink-1)]">
      {children}
    </main>
  );
};
