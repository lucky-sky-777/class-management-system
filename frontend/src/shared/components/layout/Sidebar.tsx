import { useState, useEffect } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import {
  Compass,
  FolderKanban,
  Users,
  Heart,
  User,
  ChevronDown,
  Lock,
  Globe,
  Sun,
  Moon,
  X,
} from "lucide-react";
import { useHome } from "@features/home/hooks/useHome";
import { useUIStore, useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { BrandMark } from "@shared/components/ui/BrandMark";

const NAV_ITEMS = [
  { to: "/", label: "Khám phá", icon: Compass, end: true },
  { to: "/groups", label: "Nhóm học", icon: FolderKanban, end: false },
  { to: "/friends", label: "Bạn bè", icon: Users, end: false },
  { to: "/favorites", label: "Yêu thích", icon: Heart, end: false },
  { to: "/profile", label: "Hồ sơ", icon: User, end: false },
];

export const Sidebar = () => {
  const [isClassesOpen, setIsClassesOpen] = useState(true);
  const location = useLocation();
  const { classes, isLoading, refresh } = useHome();

  const isSidebarOpen = useUIStore((state) => state.isSidebarOpen);
  const setSidebarOpen = useUIStore((state) => state.setSidebarOpen);
  const theme = useUIStore((state) => state.theme);
  const toggleTheme = useUIStore((state) => state.toggleTheme);
  const showToast = useToastStore((state) => state.showToast);

  useEffect(() => {
    const handleRefresh = () => {
      refresh();
    };
    window.addEventListener("refreshHomeClasses", handleRefresh);
    return () => window.removeEventListener("refreshHomeClasses", handleRefresh);
  }, [refresh]);

  useEffect(() => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  }, [location.pathname, setSidebarOpen]);

  const myClasses = classes || [];

  return (
    <>
      {isSidebarOpen ? (
        <div
          className="fixed inset-0 bg-[var(--scrim)] backdrop-blur-[2px] z-overlay lg:hidden animate-fade-in"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      <aside
        aria-label="Điều hướng chính"
        className={`fixed lg:sticky top-0 left-0 z-modal lg:z-nav h-[100dvh] w-[var(--sidebar-w)] shrink-0 bg-[var(--sidebar-bg)] border-r border-[var(--sidebar-border)] flex flex-col transition-transform duration-200 ease-drawer ${
          isSidebarOpen
            ? "translate-x-0"
            : "-translate-x-full lg:hidden"
        }`}
      >
        {/* Brand header */}
        <div className="h-[var(--topbar-h)] px-4 flex items-center justify-between border-b border-[var(--sidebar-border)] shrink-0">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-[var(--ink-1)] font-semibold text-[15px] tracking-[-0.015em]"
          >
            <BrandMark size={26} />
            <span>StudySpace</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Đóng menu"
            className="lg:hidden w-8 h-8 rounded-[8px] flex items-center justify-center text-[var(--ink-2)] hover:bg-[var(--bg-surface-2)]"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-6 overscroll-contain">
          <ul className="space-y-0.5">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 h-9 px-3 rounded-[10px] text-[13.5px] transition-colors duration-150 ${
                      isActive
                        ? "bg-[var(--sidebar-active-bg)] text-[var(--ink-1)] font-medium"
                        : "text-[var(--ink-2)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)] font-normal"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        size={17}
                        strokeWidth={isActive ? 2 : 1.65}
                        className={
                          isActive
                            ? "text-[var(--accent)] shrink-0"
                            : "text-[var(--ink-3)] shrink-0"
                        }
                        aria-hidden="true"
                      />
                      <span className="truncate">{label}</span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>

          {/* Contextual study groups list */}
          <div>
            <button
              type="button"
              onClick={() => setIsClassesOpen((prev) => !prev)}
              aria-expanded={isClassesOpen}
              className="w-full flex items-center justify-between px-3 py-1.5 text-[12px] font-medium text-[var(--ink-3)] hover:text-[var(--ink-2)] transition-colors"
            >
              <span>Nhóm của bạn</span>
              <ChevronDown
                size={14}
                className={`transition-transform duration-150 ${
                  isClassesOpen ? "rotate-0" : "-rotate-90"
                }`}
                aria-hidden="true"
              />
            </button>

            {isClassesOpen ? (
              <ul className="mt-1 space-y-0.5">
                {isLoading ? (
                  <>
                    <li className="px-3 py-1.5">
                      <div className="skeleton h-4 w-4/5" />
                    </li>
                    <li className="px-3 py-1.5">
                      <div className="skeleton h-4 w-3/5" />
                    </li>
                  </>
                ) : myClasses.length > 0 ? (
                  myClasses.map((item) => {
                    const isPending = item.status !== "JOINED";
                    if (isPending) {
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() =>
                              showToast(
                                "Yêu cầu tham gia đang chờ chủ nhóm duyệt.",
                                ToastType.WARNING,
                              )
                            }
                            className="w-full flex items-center justify-between gap-2 h-8 px-3 rounded-[9px] text-[13px] text-[var(--ink-3)] hover:bg-[var(--bg-surface-2)] transition-colors text-left"
                            title="Đang chờ duyệt"
                          >
                            <span className="truncate">{item.name}</span>
                            <Lock size={12} className="shrink-0 text-[var(--amber-text)]" aria-hidden="true" />
                          </button>
                        </li>
                      );
                    }

                    return (
                      <li key={item.id}>
                        <NavLink
                          to={`/class/${item.id}/document`}
                          className={({ isActive }) =>
                            `flex items-center justify-between gap-2 h-8 px-3 rounded-[9px] text-[13px] transition-colors ${
                              isActive
                                ? "bg-[var(--sidebar-active-bg)] text-[var(--ink-1)] font-medium"
                                : "text-[var(--ink-2)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]"
                            }`
                          }
                        >
                          <span className="truncate">{item.name}</span>
                          {item.privacy === "PUBLIC" ? (
                            <Globe
                              size={12}
                              className="shrink-0 text-[var(--ink-3)]"
                              aria-label="Công khai"
                            />
                          ) : (
                            <Lock
                              size={12}
                              className="shrink-0 text-[var(--ink-3)]"
                              aria-label="Riêng tư"
                            />
                          )}
                        </NavLink>
                      </li>
                    );
                  })
                ) : (
                  <li className="px-3 py-2 text-[12px] text-[var(--ink-3)]">
                    Chưa tham gia nhóm nào
                  </li>
                )}
              </ul>
            ) : null}
          </div>
        </nav>

        {/* Bottom theme control */}
        <div className="p-3 border-t border-[var(--sidebar-border)] shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-between h-9 px-3 rounded-[10px] text-[13px] text-[var(--ink-2)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)] transition-colors"
          >
            <span>{theme === "light" ? "Giao diện tối" : "Giao diện sáng"}</span>
            {theme === "light" ? (
              <Moon size={15} strokeWidth={1.65} aria-hidden="true" />
            ) : (
              <Sun size={15} strokeWidth={1.65} aria-hidden="true" />
            )}
          </button>
        </div>
      </aside>
    </>
  );
};

export const MobileBottomNav = () => (
  <nav
    aria-label="Điều hướng di động"
    className="md:hidden fixed bottom-0 left-0 right-0 z-nav lg-glass-bar border-t border-[var(--rule)] px-2 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))]"
  >
    <ul className="grid grid-cols-5 gap-1">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-[10px] text-[11px] font-medium transition-colors ${
                isActive ? "text-[var(--accent-text)]" : "text-[var(--ink-3)]"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={19}
                  strokeWidth={isActive ? 2 : 1.65}
                  aria-hidden="true"
                />
                <span className="truncate max-w-full px-0.5">{label}</span>
              </>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  </nav>
);
