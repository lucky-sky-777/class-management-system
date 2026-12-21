import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Search,
  FolderKanban,
  Users,
  Heart,
  User,
  ChevronDown,
  Lock,
  Globe,
} from "lucide-react";
import { useHome } from "@features/home/hooks/useHome";
import { useUIStore, useToastStore } from "@app/store";
import { ClassStatus, ToastType } from "@shared/domain/enums";

const PRIMARY_NAV = [
  { to: "/", label: "Khám phá", icon: Search, end: true },
  { to: "/groups", label: "Nhóm học", icon: FolderKanban, end: false },
  { to: "/favorites", label: "Yêu thích", icon: Heart, end: false },
  { to: "/friends", label: "Bạn bè", icon: Users, end: false },
  { to: "/profile", label: "Hồ sơ", icon: User, end: false },
];

export const Sidebar = () => {
  const [isClassesOpen, setIsClassesOpen] = useState(true);
  const location = useLocation();
  const { classes, isLoading } = useHome();
  const isSidebarOpen = useUIStore((s) => s.isSidebarOpen);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);
  const showToast = useToastStore((s) => s.showToast);

  const handleCloseOnMobile = () => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  const handlePendingClick = () => {
    showToast(
      "Yêu cầu tham gia của bạn đang chờ chủ nhóm duyệt.",
      ToastType.WARNING,
    );
  };

  return (
    <>
      {isSidebarOpen ? (
        <div
          className="fixed inset-0 bg-[var(--scrim)] z-30 lg:hidden animate-ui-fade"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      <aside
        aria-label="Thanh điều hướng bên"
        className={[
          "w-[248px] shrink-0 bg-[var(--sidebar-bg)] border-r border-[var(--sidebar-border)] flex flex-col",
          "fixed lg:static top-[56px] bottom-0 left-0 z-40 h-[calc(100dvh-56px)] lg:h-full",
          "transition-[transform,margin-left] duration-200 ease-[var(--ease-drawer)]",
          isSidebarOpen
            ? "translate-x-0 lg:ml-0"
            : "-translate-x-full lg:-ml-[248px]",
        ].join(" ")}
      >
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
          {/* Primary Navigation */}
          <ul className="space-y-0.5">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={handleCloseOnMobile}
                    className={({ isActive }) =>
                      [
                        "flex items-center gap-2.5 h-9 px-3 rounded-[10px] text-[13.5px] font-medium transition-colors duration-150",
                        isActive
                          ? "bg-[var(--sidebar-active-bg)] text-[var(--sidebar-text-active)] font-semibold"
                          : "text-[var(--sidebar-text)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]",
                      ].join(" ")
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          size={17}
                          strokeWidth={isActive ? 2 : 1.65}
                          className={
                            isActive
                              ? "text-[var(--sidebar-accent)] shrink-0"
                              : "text-[var(--ink-3)] shrink-0"
                          }
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>

          {/* Persistent Joined Classes section (always discoverable across workspace!) */}
          <div className="pt-4 border-t border-[var(--rule)]">
            <button
              type="button"
              onClick={() => setIsClassesOpen((v) => !v)}
              aria-expanded={isClassesOpen}
              className="w-full flex items-center justify-between px-3 py-1.5 text-[12px] font-medium text-[var(--ink-3)] hover:text-[var(--ink-1)] transition-colors"
            >
              <span>Lớp của bạn</span>
              <div className="flex items-center gap-1.5">
                {classes.length > 0 ? (
                  <span className="tabular-nums text-[11px]">{classes.length}</span>
                ) : null}
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-150 ${
                    isClassesOpen ? "rotate-0" : "-rotate-90"
                  }`}
                  aria-hidden="true"
                />
              </div>
            </button>

            {isClassesOpen ? (
              <ul className="mt-1 space-y-0.5">
                {isLoading ? (
                  <>
                    <li className="px-3 py-1.5">
                      <div className="skeleton h-5 w-4/5 rounded-md" />
                    </li>
                    <li className="px-3 py-1.5">
                      <div className="skeleton h-5 w-3/5 rounded-md" />
                    </li>
                  </>
                ) : classes.length > 0 ? (
                  classes.map((item) => {
                    const isPending = item.status !== ClassStatus.JOINED;
                    const isClassActive = location.pathname.startsWith(
                      `/class/${item.id}`,
                    );

                    if (isPending) {
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={handlePendingClick}
                            title="Đang chờ chủ nhóm duyệt"
                            className="w-full flex items-center justify-between gap-2 h-9 px-3 rounded-[10px] text-[13px] text-[var(--ink-3)] hover:bg-[var(--bg-surface-2)] transition-colors text-left"
                          >
                            <span className="truncate min-w-0">{item.name}</span>
                            <Lock
                              size={12}
                              className="text-[var(--amber-text)] shrink-0"
                              aria-label="Đang chờ duyệt"
                            />
                          </button>
                        </li>
                      );
                    }

                    return (
                      <li key={item.id}>
                        <NavLink
                          to={`/class/${item.id}/document`}
                          onClick={handleCloseOnMobile}
                          className={[
                            "flex items-center justify-between gap-2 h-9 px-3 rounded-[10px] text-[13px] transition-colors",
                            isClassActive
                              ? "bg-[var(--sidebar-active-bg)] text-[var(--ink-1)] font-medium"
                              : "text-[var(--ink-2)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-1)]",
                          ].join(" ")}
                        >
                          <span className="truncate min-w-0">{item.name}</span>
                          {item.privacy === "PUBLIC" ? (
                            <Globe
                              size={12}
                              className="text-[var(--ink-4)] shrink-0"
                              aria-label="Công khai"
                            />
                          ) : (
                            <Lock
                              size={12}
                              className="text-[var(--ink-4)] shrink-0"
                              aria-label="Riêng tư"
                            />
                          )}
                        </NavLink>
                      </li>
                    );
                  })
                ) : (
                  <li className="px-3 py-2 text-[12px] text-[var(--ink-3)]">
                    Chưa tham gia lớp nào.
                  </li>
                )}
              </ul>
            ) : null}
          </div>
        </nav>
      </aside>
    </>
  );
};
