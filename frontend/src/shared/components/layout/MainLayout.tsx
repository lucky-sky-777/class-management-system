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
    const handleResize = () => {
      setSidebarOpen(window.innerWidth >= 768);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [setSidebarOpen]);

  return (
    <div className="h-dvh flex flex-col bg-[var(--bg-paper)] overflow-hidden transition-colors duration-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[700] focus:px-4 focus:py-2 focus:rounded-[var(--r-md)] focus:bg-[var(--primary)] focus:text-white focus:text-sm focus:font-semibold focus:shadow-[var(--shadow-md)]"
      >
        Chuyển đến nội dung chính
      </a>

      <Header />

      <div className="flex flex-1 overflow-hidden relative min-h-0">
        <Sidebar />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 overflow-y-auto p-0 relative min-w-0 focus:outline-none"
        >
          {children}
        </main>
      </div>
    </div>
  );
};
