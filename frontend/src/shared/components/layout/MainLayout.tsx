import React, { useEffect } from "react";
import { Header } from "@shared/components/layout/Header";
import { Sidebar } from "@shared/components/layout/Sidebar";
import { useUIStore } from "@app/store";

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout = ({ children }: MainLayoutProps) => {
  const setSidebarOpen = useUIStore((state) => state.setSidebarOpen);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = (matches: boolean) => setSidebarOpen(matches);
    sync(mq.matches);

    const handler = (e: MediaQueryListEvent) => sync(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [setSidebarOpen]);

  return (
    <div className="min-h-[100svh] h-[100dvh] flex flex-col bg-[var(--bg-paper)] overflow-hidden">
      <a href="#main-content" className="skip-link">
        Chuyển tới nội dung chính
      </a>
      <Header />
      <div className="flex flex-1 min-h-0 overflow-hidden relative">
        <Sidebar />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 min-w-0 overflow-y-auto outline-none relative"
        >
          {children}
        </main>
      </div>
    </div>
  );
};
