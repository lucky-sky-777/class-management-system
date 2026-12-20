import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Home,
  BookOpen,
  Users,
  ChevronDown,
  Lock,
  Globe,
  Heart,
  User,
  UserPlus,
} from "lucide-react";
import { useHome } from "@features/home/hooks/useHome";
import { useUIStore, useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

const PRIMARY_NAV = [
  { to: "/", label: "Trang chủ", icon: Home, end: true },
  { to: "/groups", label: "Nhóm học", icon: BookOpen, end: false },
];

const SECONDARY_NAV = [
  { to: "/friends", label: "Bạn bè", icon: UserPlus },
  { to: "/favorites", label: "Yêu thích", icon: Heart },
  { to: "/profile", label: "Hồ sơ cá nhân", icon: User },
];

export const Sidebar = () => {
  const [isRegisteredOpen, setIsRegisteredOpen] = useState(true);
  const location = useLocation();
  const { classes, isLoading, refresh } = useHome();

  const isSidebarOpen = useUIStore((state) => state.isSidebarOpen);
  const setSidebarOpen = useUIStore((state) => state.setSidebarOpen);
  const showToast = useToastStore((state) => state.showToast);

  useEffect(() => {
    const handleRefresh = () => refresh();
    window.addEventListener("refreshHomeClasses", handleRefresh);
    return () => window.removeEventListener("refreshHomeClasses", handleRefresh);
  }, [refresh]);

  // Close drawer automatically on route change below lg
  useEffect(() => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  }, [location.pathname, setSidebarOpen]);

  // Escape closes mobile drawer
  useEffect(() => {
    if (!isSidebarOpen || window.innerWidth >= 1024) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSidebarOpen, setSidebarOpen]);

  const handlePendingClick = () => {
    showToast(
      "Yêu cầu tham gia của bạn đang chờ chủ nhóm duyệt.",
      ToastType.WARNING,
    );
  };

  const myClasses = classes || [];
  const isGroupSection =
    location.pathname.startsWith("/groups") || location.pathname.startsWith("/class");

  const navItemClass = (isActive: boolean) =>
    [
      "relative flex items-center gap-3 px-3 py-2 rounded-[var(--r-md)] text-sm font-medium",
      "transition-[background-color,color] duration-140 ease-[var(--ease-out)]",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
      isActive
        ? "bg-[var(--sidebar-active-bg)] text-[var(--sidebar-text-active)] font-semibold"
        : "text-[var(--sidebar-text)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]",
    ].join(" ");

  return (
    <>
      {/* Backdrop on tablet & mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 top-14 bg-[var(--bg-overlay)] backdrop-blur-[1px] z-[240] lg:hidden modal-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Thanh điều hướng chính"
        className={[
          "bg-[var(--sidebar-bg)] border-r border-[var(--sidebar-border)] flex flex-col",
          "fixed lg:static top-14 left-0 bottom-0 lg:top-auto z-[250] lg:z-auto w-60 shrink-0",
          "transition-transform duration-[260ms] ease-[var(--ease-drawer)]",
          isSidebarOpen
            ? "translate-x-0 lg:flex"
            : "-translate-x-full lg:hidden",
        ].join(" ")}
      >
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1 custom-scrollbar">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => navItemClass(isActive)}
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-[var(--sidebar-accent)]"
                        aria-hidden="true"
                      />
                    )}
                    <Icon size={18} className="shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}

          {isGroupSection && (
            <div className="pt-3 pb-1">
              <button
                type="button"
                onClick={() => setIsRegisteredOpen((prev) => !prev)}
                aria-expanded={isRegisteredOpen}
                className="w-full flex items-center justify-between px-3 py-1.5 rounded-[var(--r-sm)] text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-[background-color,color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <span>Lớp đã tham gia</span>
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  className={`transition-transform duration-180 ease-[var(--ease-out)] ${
                    isRegisteredOpen ? "rotate-180" : "rotate-0"
                  }`}
                />
              </button>

              {isRegisteredOpen && (
                <ul className="mt-1 space-y-0.5">
                  {isLoading ? (
                    <li className="px-3 py-2 space-y-2">
                      <div className="skeleton h-4 w-full" />
                      <div className="skeleton h-4 w-3/4" />
                    </li>
                  ) : myClasses.length > 0 ? (
                    myClasses.map((item) => {
                      const isPending = item.status !== "JOINED";
                      return (
                        <li key={item.id}>
                          {isPending ? (
                            <button
                              type="button"
                              onClick={handlePendingClick}
                              title="Lớp đang chờ chủ nhóm duyệt"
                              className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-[var(--r-md)] text-sm text-[var(--ink-3)] hover:bg-[var(--bg-surface-2)] transition-[background-color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                <Users size={16} className="shrink-0" aria-hidden="true" />
                                <span className="truncate">{item.name}</span>
                              </span>
                              <Lock
                                size={12}
                                className="shrink-0 text-[var(--amber-text)]"
                                aria-hidden="true"
                              />
                            </button>
                          ) : (
                            <NavLink
                              to={`/class/${item.id}/document`}
                              className={({ isActive }) =>
                                [
                                  "flex items-center justify-between gap-2 px-3 py-2 rounded-[var(--r-md)] text-sm transition-[background-color,color] duration-140",
                                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
                                  isActive
                                    ? "bg-[var(--sidebar-active-bg)] text-[var(--sidebar-text-active)] font-semibold"
                                    : "text-[var(--sidebar-text)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]",
                                ].join(" ")
                              }
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                <Users size={16} className="shrink-0" aria-hidden="true" />
                                <span className="truncate">{item.name}</span>
                              </span>
                              {item.privacy === "PUBLIC" ? (
                                <Globe
                                  size={12}
                                  className="shrink-0 text-[var(--green-text)] opacity-80"
                                  aria-label="Cộng đồng"
                                />
                              ) : (
                                <Lock
                                  size={12}
                                  className="shrink-0 text-[var(--amber-text)] opacity-80"
                                  aria-label="Nhóm kín"
                                />
                              )}
                            </NavLink>
                          )}
                        </li>
                      );
                    })
                  ) : (
                    <li className="px-3 py-2 text-xs text-[var(--ink-3)]">
                      Chưa tham gia lớp nào
                    </li>
                  )}
                </ul>
              )}
            </div>
          )}

          <div className="pt-2 mt-2 border-t border-[var(--rule)] space-y-1">
            {SECONDARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => navItemClass(isActive)}
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span
                          className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-[var(--sidebar-accent)]"
                          aria-hidden="true"
                        />
                      )}
                      <Icon size={18} className="shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>
      </aside>
    </>
  );
};
