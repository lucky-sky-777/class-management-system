import React, { useEffect } from "react";
import { Header } from "@shared/components/layout/Header";
import { Sidebar, MobileBottomNav } from "@shared/components/layout/Sidebar";
import { useUIStore } from "@app/store";

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout = ({ children }: MainLayoutProps) => {
  const setSidebarOpen = useUIStore((state) => state.setSidebarOpen);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    setSidebarOpen(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setSidebarOpen(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [setSidebarOpen]);

  return (
    <div className="min-h-[100dvh] flex bg-[var(--bg-paper)] text-[var(--ink-1)] overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-tooltip focus:px-3 focus:py-2 focus:rounded-[8px] focus:bg-[var(--ink-1)] focus:text-[var(--bg-surface)] focus:text-[13px] focus:font-medium"
      >
        Chuyển đến nội dung chính
      </a>

      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 min-h-[100dvh]">
        <Header />
        <main
          id="main-content"
          className="flex-1 min-w-0 pb-[calc(68px+env(safe-area-inset-bottom))] md:pb-0"
        >
          {children}
        </main>
      </div>

      <MobileBottomNav />
    </div>
  );
};
