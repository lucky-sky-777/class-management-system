import React, { useEffect, useMemo, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useParams } from "react-router-dom";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";
import { useAuth } from "@features/auth";
import { useHome } from "@features/home/hooks/useHome";
import { CreateClassModal } from "@features/home/components/CreateClassModal";
import { JoinClassModal } from "@features/home/components/JoinClassModal";
import { useToastStore, useUIStore } from "@app/store";
import { ClassStatus, ToastType } from "@shared/domain/enums";
import { Avatar, Button, DropdownMenu } from "@shared/components/ui";

interface MainLayoutProps {
  children: React.ReactNode;
}

const PRIMARY_NAV = [
  { label: "Học liệu mở", shortLabel: "Học liệu", to: "/", icon: Icons.BookOpen, end: true },
  { label: "Lớp học", shortLabel: "Lớp học", to: "/groups", icon: Icons.Users, end: false },
  { label: "Đã lưu", shortLabel: "Đã lưu", to: "/favorites", icon: Icons.Heart, end: false },
  { label: "Bạn bè", shortLabel: "Bạn bè", to: "/friends", icon: Icons.UserPlus, end: false },
] as const;

const CLASS_SUBROUTE_LABELS: Record<string, string> = {
  document: "Tài liệu",
  members: "Thành viên",
  activity: "Hoạt động",
  absent: "Nghỉ phép",
  fund: "Quỹ lớp",
  emulation: "Thi đua",
  diagram: "Sơ đồ lớp",
};

function resolveBreadcrumb(pathname: string, className?: string): {
  section: string;
  sectionTo?: string;
  current?: string;
} {
  if (pathname === "/") return { section: "Học liệu mở" };
  if (pathname.startsWith("/groups")) return { section: "Lớp học" };
  if (pathname.startsWith("/favorites")) return { section: "Đã lưu" };
  if (pathname.startsWith("/friends")) return { section: "Bạn bè" };
  if (pathname.startsWith("/change-password")) {
    return { section: "Hồ sơ cá nhân", sectionTo: "/profile", current: "Đổi mật khẩu" };
  }
  if (pathname.startsWith("/profile")) return { section: "Hồ sơ cá nhân" };
  if (pathname.startsWith("/class/")) {
    const parts = pathname.split("/").filter(Boolean);
    const subKey = parts[2] || "document";
    const subLabel = CLASS_SUBROUTE_LABELS[subKey] || "Tài liệu";
    return {
      section: className || "Lớp học",
      sectionTo: "/groups",
      current: subLabel,
    };
  }
  return { section: "Class Management" };
}

export const MainLayout = ({ children }: MainLayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { classId } = useParams<{ classId: string }>();
  const { user, isAuthenticated, logout } = useAuth();
  const { classes, refresh } = useHome();

  const theme = useUIStore((state) => state.theme);
  const toggleTheme = useUIStore((state) => state.toggleTheme);
  const showToast = useToastStore((state) => state.showToast);

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);

  useEffect(() => {
    const handleRefresh = () => refresh();
    const handleOpenCreate = () => setIsCreateModalOpen(true);
    const handleOpenJoin = () => setIsJoinModalOpen(true);

    window.addEventListener("refreshHomeClasses", handleRefresh);
    window.addEventListener("openCreateClassModal", handleOpenCreate);
    window.addEventListener("openJoinClassModal", handleOpenJoin);

    return () => {
      window.removeEventListener("refreshHomeClasses", handleRefresh);
      window.removeEventListener("openCreateClassModal", handleOpenCreate);
      window.removeEventListener("openJoinClassModal", handleOpenJoin);
    };
  }, [refresh]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const myClasses = useMemo(() => classes || [], [classes]);
  const joinedCount = useMemo(
    () => myClasses.filter((c) => c.status === ClassStatus.JOINED).length,
    [myClasses],
  );
  const currentClass = myClasses.find((item) => String(item.id) === classId);
  const breadcrumb = resolveBreadcrumb(location.pathname, currentClass?.name);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const renderSidebarContent = (isMobileDrawer = false) => {
    const isCollapsed = !isMobileDrawer && collapsed;

    return (
      <div className="flex h-full flex-col bg-surface">
        {/* Brand Row */}
        <div
          className={cn(
            "flex h-14 shrink-0 items-center border-b border-hairline",
            isCollapsed ? "justify-center px-2" : "justify-between gap-2 px-4",
          )}
        >
          <Link
            to="/"
            onClick={() => {
              setMobileOpen(false);
              if (location.pathname === "/") {
                window.dispatchEvent(new Event("refreshHomeClasses"));
              }
            }}
            className="flex min-w-0 items-center gap-2.5 text-ink"
            title="Class Management"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent-fill text-accent-ink">
              <Icons.AcademicCap size={18} />
            </span>
            {!isCollapsed && (
              <span translate="no" className="truncate text-sm font-semibold tracking-tight text-ink">
                Class Management
              </span>
            )}
          </Link>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Đóng thanh điều hướng"
              className="cm-hit grid size-8 cursor-pointer place-items-center rounded-lg text-ink-3 hover:bg-surface-2 hover:text-ink"
            >
              <Icons.X size={18} />
            </button>
          ) : (
            !isCollapsed && (
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                aria-label="Thu gọn thanh bên"
                title="Thu gọn thanh bên"
                className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-ink-3 hover:bg-surface-2 hover:text-ink"
              >
                <Icons.ChevronLeft size={16} />
              </button>
            )
          )}
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Điều hướng chính"
          className="custom-scrollbar flex-1 overflow-y-auto px-2.5 py-3"
        >
          {isCollapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Mở rộng thanh bên"
              title="Mở rộng thanh bên"
              className="mb-2 flex h-9 w-full cursor-pointer items-center justify-center rounded-lg text-ink-3 hover:bg-surface-2 hover:text-ink"
            >
              <Icons.ChevronRight size={16} />
            </button>
          )}

          <ul className="space-y-0.5">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    title={isCollapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      cn(
                        "flex h-9 items-center rounded-lg text-sm font-medium transition-colors duration-fast",
                        isCollapsed ? "justify-center px-0" : "gap-2.5 px-2.5",
                        isActive
                          ? "bg-accent/10 text-accent-strong"
                          : "text-ink-2 hover:bg-surface-2 hover:text-ink",
                      )
                    }
                  >
                    <Icon size={18} className="shrink-0" />
                    {!isCollapsed && (
                      <>
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {item.to === "/groups" && joinedCount > 0 && (
                          <span className="tabular-nums rounded-md bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-ink-2">
                            {joinedCount}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>

          {/* My Classes Section */}
          {isAuthenticated && (
            <div className="mt-5 border-t border-hairline pt-4">
              {!isCollapsed ? (
                <div className="mb-1.5 flex items-center justify-between gap-2 px-2.5">
                  <span className="text-xs font-medium text-ink-3">
                    Lớp học của tôi
                  </span>
                  <DropdownMenu
                    align="right"
                    trigger={({ onClick, "aria-expanded": expanded, "aria-haspopup": haspopup }) => (
                      <button
                        type="button"
                        onClick={onClick}
                        aria-expanded={expanded}
                        aria-haspopup={haspopup}
                        aria-label="Tạo hoặc tham gia lớp"
                        title="Tạo hoặc tham gia lớp"
                        className="grid size-6 cursor-pointer place-items-center rounded-md text-ink-3 transition-colors duration-fast hover:bg-surface-2 hover:text-ink"
                      >
                        <Icons.Plus size={14} />
                      </button>
                    )}
                    items={[
                      {
                        id: "create-class",
                        label: "Tạo lớp mới",
                        icon: <Icons.Plus size={16} />,
                        onSelect: () => {
                          setMobileOpen(false);
                          setIsCreateModalOpen(true);
                        },
                      },
                      {
                        id: "join-class",
                        label: "Tham gia bằng mã",
                        icon: <Icons.LogIn size={16} />,
                        onSelect: () => {
                          setMobileOpen(false);
                          setIsJoinModalOpen(true);
                        },
                      },
                    ]}
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(true)}
                  aria-label="Tạo lớp mới"
                  title="Tạo lớp mới"
                  className="mb-1.5 flex h-8 w-full cursor-pointer items-center justify-center rounded-lg text-ink-3 hover:bg-surface-2 hover:text-ink"
                >
                  <Icons.Plus size={16} />
                </button>
              )}

              {myClasses.length === 0 ? (
                !isCollapsed && (
                  <p className="px-2.5 py-2 text-xs text-ink-3">
                    Chưa tham gia lớp nào.
                  </p>
                )
              ) : (
                <ul className="space-y-0.5">
                  {myClasses.slice(0, 12).map((cls) => {
                    const isPending = cls.status !== ClassStatus.JOINED;
                    const isActive = classId === String(cls.id);
                    const initial = (cls.name || "L").trim().charAt(0).toUpperCase();

                    return (
                      <li key={cls.id}>
                        <button
                          type="button"
                          title={cls.name}
                          onClick={() => {
                            setMobileOpen(false);
                            if (isPending) {
                              showToast(
                                "Yêu cầu tham gia của bạn đang chờ chủ nhóm duyệt.",
                                ToastType.WARNING,
                              );
                              return;
                            }
                            navigate(`/class/${cls.id}/document`);
                          }}
                          className={cn(
                            "flex h-9 w-full cursor-pointer items-center rounded-lg text-left text-sm transition-colors duration-fast",
                            isCollapsed ? "justify-center px-0" : "gap-2.5 px-2.5",
                            isActive
                              ? "bg-accent/10 font-medium text-accent-strong"
                              : "text-ink-2 hover:bg-surface-2 hover:text-ink",
                          )}
                        >
                          <span
                            className={cn(
                              "grid size-5 shrink-0 place-items-center rounded text-[11px] font-semibold",
                              isActive
                                ? "bg-accent-fill text-accent-ink"
                                : "bg-surface-3 text-ink-2",
                            )}
                          >
                            {isPending ? <Icons.Lock size={11} /> : initial}
                          </span>
                          {!isCollapsed && (
                            <span className="min-w-0 flex-1 truncate">{cls.name}</span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </nav>

        {/* Sidebar Footer / Account */}
        <div className="shrink-0 border-t border-hairline p-2.5">
          {isAuthenticated && user ? (
            <DropdownMenu
              align="left"
              side="top"
              menuClassName="w-56"
              trigger={({ onClick, "aria-expanded": expanded, "aria-haspopup": haspopup }) => (
                <button
                  type="button"
                  onClick={onClick}
                  aria-expanded={expanded}
                  aria-haspopup={haspopup}
                  aria-label="Menu tài khoản"
                  className={cn(
                    "flex w-full cursor-pointer items-center rounded-lg p-1.5 text-left transition-colors duration-fast hover:bg-surface-2",
                    isCollapsed ? "justify-center" : "gap-2.5",
                  )}
                >
                  <Avatar
                    src={user.avatarUrl ?? undefined}
                    name={user.displayName || user.username || "U"}
                    size="sm"
                  />
                  {!isCollapsed && (
                    <>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink">
                          {user.displayName}
                        </span>
                        <span className="block truncate text-xs text-ink-3">
                          @{user.username}
                        </span>
                      </span>
                      <Icons.ChevronUpDown size={15} className="shrink-0 text-ink-3" />
                    </>
                  )}
                </button>
              )}
              items={[
                {
                  id: "profile",
                  label: "Hồ sơ cá nhân",
                  icon: <Icons.User size={16} />,
                  onSelect: () => {
                    setMobileOpen(false);
                    navigate("/profile");
                  },
                },
                {
                  id: "password",
                  label: "Đổi mật khẩu",
                  icon: <Icons.Key size={16} />,
                  onSelect: () => {
                    setMobileOpen(false);
                    navigate("/change-password");
                  },
                },
                {
                  id: "theme",
                  label: theme === "light" ? "Chế độ tối" : "Chế độ sáng",
                  icon: theme === "light" ? <Icons.Moon size={16} /> : <Icons.Sun size={16} />,
                  onSelect: toggleTheme,
                },
                {
                  id: "logout",
                  label: "Đăng xuất",
                  icon: <Icons.LogOut size={16} />,
                  variant: "danger",
                  onSelect: handleLogout,
                },
              ]}
            />
          ) : (
            <Button
              variant="outline"
              size="sm"
              fullWidth={!isCollapsed}
              onClick={() => navigate("/login")}
              leftIcon={<Icons.User size={15} />}
            >
              {!isCollapsed && "Đăng nhập"}
            </Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-tooltip focus:rounded-lg focus:bg-accent-fill focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-accent-ink"
      >
        Chuyển đến nội dung chính
      </a>

      {/* Desktop Fixed Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-nav hidden border-r border-hairline bg-surface transition-[width] duration-base lg:block",
          collapsed ? "w-16" : "w-[244px]",
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-modal lg:hidden">
          <div
            className="absolute inset-0 bg-scrim"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Menu điều hướng di động"
            className="relative flex h-dvh w-72 max-w-[82vw] flex-col border-r border-hairline bg-surface shadow-elev-3"
          >
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div
        className={cn(
          "flex min-h-dvh flex-col transition-[padding-left] duration-base",
          collapsed ? "lg:pl-16" : "lg:pl-[244px]",
        )}
      >
        {/* Sticky Solid Top Utility Bar */}
        <header className="sticky top-0 z-sticky flex h-14 shrink-0 items-center justify-between gap-3 border-b border-hairline bg-surface px-4 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Mở menu điều hướng"
              className="cm-hit -ml-1 grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-ink-2 hover:bg-surface-2 hover:text-ink lg:hidden"
            >
              <Icons.Menu size={20} />
            </button>

            <nav aria-label="Đường dẫn trang" className="flex min-w-0 items-center gap-1.5 text-sm">
              {breadcrumb.sectionTo ? (
                <Link
                  to={breadcrumb.sectionTo}
                  className="max-w-48 truncate text-ink-2 transition-colors duration-fast hover:text-ink"
                >
                  {breadcrumb.section}
                </Link>
              ) : (
                <span className="truncate font-medium text-ink">
                  {breadcrumb.section}
                </span>
              )}

              {breadcrumb.current && (
                <>
                  <Icons.ChevronRight size={14} className="shrink-0 text-ink-4" />
                  <span className="truncate font-medium text-ink">
                    {breadcrumb.current}
                  </span>
                </>
              )}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "light"
                  ? "Chuyển sang giao diện tối"
                  : "Chuyển sang giao diện sáng"
              }
              title={theme === "light" ? "Giao diện tối" : "Giao diện sáng"}
              className="cm-hit grid size-9 cursor-pointer place-items-center rounded-lg text-ink-2 transition-colors duration-fast hover:bg-surface-2 hover:text-ink"
            >
              {theme === "light" ? <Icons.Moon size={18} /> : <Icons.Sun size={18} />}
            </button>

            {isAuthenticated && user && (
              <Link
                to="/profile"
                aria-label="Mở hồ sơ cá nhân"
                className="ml-0.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong lg:hidden"
              >
                <Avatar
                  src={user.avatarUrl ?? undefined}
                  name={user.displayName || user.username || "U"}
                  size="sm"
                />
              </Link>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main
          id="main-content"
          className="mx-auto w-full max-w-[1400px] flex-1 px-4 pt-5 pb-24 sm:px-6 sm:pt-6 md:pb-10"
        >
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Điều hướng nhanh"
        className="pb-safe fixed inset-x-0 bottom-0 z-nav grid grid-cols-5 border-t border-hairline bg-surface md:hidden"
      >
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "flex min-h-13 flex-col items-center justify-center gap-0.5 px-1 pt-1.5 text-[11px] font-medium transition-colors duration-fast",
                  isActive ? "text-accent-strong" : "text-ink-3",
                )
              }
            >
              <Icon size={20} />
              <span className="truncate">{item.shortLabel}</span>
            </NavLink>
          );
        })}
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            cn(
              "flex min-h-13 flex-col items-center justify-center gap-0.5 px-1 pt-1.5 text-[11px] font-medium transition-colors duration-fast",
              isActive ? "text-accent-strong" : "text-ink-3",
            )
          }
        >
          <Icons.User size={20} />
          <span className="truncate">Hồ sơ</span>
        </NavLink>
      </nav>

      <CreateClassModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
      <JoinClassModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
        onSuccess={() => {
          window.dispatchEvent(new Event("refreshHomeClasses"));
        }}
      />
    </div>
  );
};
