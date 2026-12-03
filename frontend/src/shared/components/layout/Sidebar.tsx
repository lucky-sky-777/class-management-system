import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Home,
  MonitorPlay,
  Users,
  ChevronDown,
  ChevronUp,
  Lock,
  Globe,
  Heart,
  User,
} from "lucide-react";
import { useHome } from "@features/home/hooks/useHome";
import { useUIStore, useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

export const Sidebar = () => {
  const [isRegisteredOpen, setIsRegisteredOpen] = useState(true);
  const location = useLocation();
  const { classes, isLoading, refresh } = useHome();

  const isSidebarOpen = useUIStore((state) => state.isSidebarOpen);
  const setSidebarOpen = useUIStore((state) => state.setSidebarOpen);
  const showToast = useToastStore((state) => state.showToast);

  const closeOnMobile = () => {
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  const handlePendingClick = () => {
    showToast(
      "Yêu cầu tham gia của bạn đang chờ chủ nhóm duyệt.",
      ToastType.WARNING,
    );
    closeOnMobile();
  };

  useEffect(() => {
    const handleRefresh = () => {
      refresh();
    };
    window.addEventListener("refreshHomeClasses", handleRefresh);
    return () => {
      window.removeEventListener("refreshHomeClasses", handleRefresh);
    };
  }, [refresh]);

  const myClasses = classes || [];
  const isGroupSection =
    location.pathname.startsWith("/groups") ||
    location.pathname.startsWith("/class");

  const navItemClass = (isActive: boolean) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-[var(--r-md)] text-sm font-medium transition-[background-color,color] duration-150 ${
      isActive
        ? "bg-[var(--sidebar-active-bg)] text-[var(--sidebar-text-active)] font-semibold"
        : "text-[var(--sidebar-text)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]"
    }`;

  return (
    <>
      {isSidebarOpen && (
        <div
          className="fixed inset-0 top-14 bg-[var(--bg-overlay)] backdrop-blur-[1px] z-[240] md:hidden animate-fade-in"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Thanh bên"
        className={`bg-[var(--sidebar-bg)] border-r border-[var(--sidebar-border)] flex flex-col fixed md:sticky top-14 z-[250] h-[calc(100dvh-56px)] w-60 shrink-0 transition-[transform,margin] duration-300 ease-[var(--ease-drawer)] ${
          isSidebarOpen
            ? "translate-x-0 md:ml-0"
            : "-translate-x-full md:-ml-60"
        }`}
      >
        <nav className="flex-1 py-3 px-2.5 overflow-y-auto overscroll-contain space-y-1">
          <NavLink
            to="/"
            end
            onClick={closeOnMobile}
            className={({ isActive }) => navItemClass(isActive)}
          >
            {({ isActive }) => (
              <>
                <Home size={18} className="shrink-0" aria-hidden="true" />
                <span className="truncate">Trang chủ</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[var(--sidebar-accent)] shrink-0" />
                )}
              </>
            )}
          </NavLink>

          <NavLink
            to="/groups"
            onClick={closeOnMobile}
            className={({ isActive }) => navItemClass(isActive)}
          >
            {({ isActive }) => (
              <>
                <MonitorPlay size={18} className="shrink-0" aria-hidden="true" />
                <span className="truncate">Nhóm học</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[var(--sidebar-accent)] shrink-0" />
                )}
              </>
            )}
          </NavLink>

          {isGroupSection && (
            <div className="pt-3 mt-2 border-t border-[var(--rule)]">
              <button
                type="button"
                onClick={() => setIsRegisteredOpen((prev) => !prev)}
                aria-expanded={isRegisteredOpen}
                className="w-full flex items-center justify-between px-3 py-2 text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] rounded-[var(--r-md)] transition-colors"
              >
                <span className="text-[11px] font-semibold tracking-wider uppercase">
                  Đã đăng ký
                </span>
                {isRegisteredOpen ? (
                  <ChevronUp size={14} aria-hidden="true" />
                ) : (
                  <ChevronDown size={14} aria-hidden="true" />
                )}
              </button>

              {isRegisteredOpen && (
                <ul className="mt-1 flex flex-col gap-0.5">
                  {isLoading ? (
                    <li className="px-3 py-2 space-y-2">
                      <div className="skeleton h-8 w-full" />
                      <div className="skeleton h-8 w-4/5" />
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
                              className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-[var(--r-md)] text-[var(--ink-3)] hover:bg-[var(--bg-surface-2)] transition-colors text-left"
                              title="Lớp đang chờ giáo viên duyệt"
                            >
                              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                <Users size={16} className="shrink-0" aria-hidden="true" />
                                <span className="text-sm font-medium truncate">
                                  {item.name}
                                </span>
                              </div>
                              <Lock
                                size={12}
                                className="text-[var(--amber-text)] shrink-0"
                                aria-label="Đang chờ duyệt"
                              />
                            </button>
                          ) : (
                            <NavLink
                              to={`/class/${item.id}/document`}
                              onClick={closeOnMobile}
                              className={({ isActive }) =>
                                `flex items-center justify-between gap-2 px-3 py-2 rounded-[var(--r-md)] transition-[background-color,color] duration-150 ${
                                  isActive
                                    ? "bg-[var(--sidebar-active-bg)] text-[var(--sidebar-text-active)] font-semibold"
                                    : "text-[var(--sidebar-text)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]"
                                }`
                              }
                            >
                              {({ isActive }) => (
                                <>
                                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                    <Users size={16} className="shrink-0" aria-hidden="true" />
                                    <span className="text-sm truncate">
                                      {item.name}
                                    </span>
                                  </div>
                                  <span
                                    title={
                                      item.privacy === "PUBLIC"
                                        ? "Cộng đồng"
                                        : "Nhóm kín"
                                    }
                                    className="shrink-0"
                                  >
                                    {item.privacy === "PUBLIC" ? (
                                      <Globe
                                        size={12}
                                        className={
                                          isActive
                                            ? "text-[var(--primary-text)]"
                                            : "text-[var(--green-text)] opacity-80"
                                        }
                                        aria-label="Cộng đồng"
                                      />
                                    ) : (
                                      <Lock
                                        size={12}
                                        className={
                                          isActive
                                            ? "text-[var(--primary-text)]"
                                            : "text-[var(--amber-text)] opacity-80"
                                        }
                                        aria-label="Nhóm kín"
                                      />
                                    )}
                                  </span>
                                </>
                              )}
                            </NavLink>
                          )}
                        </li>
                      );
                    })
                  ) : (
                    <li className="px-3 py-3 text-xs text-[var(--ink-3)]">
                      Chưa tham gia lớp nào
                    </li>
                  )}
                </ul>
              )}
            </div>
          )}

          <NavLink
            to="/favorites"
            onClick={closeOnMobile}
            className={({ isActive }) => navItemClass(isActive)}
          >
            {({ isActive }) => (
              <>
                <Heart size={18} className="shrink-0" aria-hidden="true" />
                <span className="truncate">Yêu thích</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[var(--sidebar-accent)] shrink-0" />
                )}
              </>
            )}
          </NavLink>

          <NavLink
            to="/profile"
            onClick={closeOnMobile}
            className={({ isActive }) => navItemClass(isActive)}
          >
            {({ isActive }) => (
              <>
                <User size={18} className="shrink-0" aria-hidden="true" />
                <span className="truncate">Hồ sơ cá nhân</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[var(--sidebar-accent)] shrink-0" />
                )}
              </>
            )}
          </NavLink>
        </nav>
      </aside>
    </>
  );
};
