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
    const media = window.matchMedia("(min-width: 1024px)");
    const handleChange = () => setSidebarOpen(media.matches);
    handleChange();
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, [setSidebarOpen]);

  return (
    <div className="h-screen h-dvh flex flex-col bg-[var(--bg-paper)] text-[var(--ink-1)] overflow-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[700] focus:px-4 focus:py-2 focus:rounded-[var(--r-md)] focus:bg-[var(--primary-solid)] focus:text-white focus:text-sm focus:font-semibold focus:shadow-[var(--shadow-lg)]"
      >
        Chuyển đến nội dung chính
      </a>

      <Header />

      <div className="flex flex-1 min-h-0 overflow-hidden relative">
        <Sidebar />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 min-w-0 overflow-y-auto overflow-x-clip relative focus:outline-none"
        >
          {children}
        </main>
      </div>
    </div>
  );
};
