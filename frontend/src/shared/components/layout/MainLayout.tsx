import React, { useEffect, useMemo, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useParams } from "react-router-dom";
import { Icons } from "@shared/components/icons";
import {
  Avatar,
  Button,
  CommandPalette,
  DropdownMenu,
  type CommandItem,
} from "@shared/components/ui";
import { useAuth } from "@features/auth";
import { useHome } from "@features/home/hooks/useHome";
import { CreateClassModal } from "@features/home/components/CreateClassModal";
import { JoinClassModal } from "@features/home/components/JoinClassModal";
import { useToastStore, useUIStore } from "@app/store";
import { ClassStatus, ToastType } from "@shared/domain/enums";
import { cn } from "@/lib/cn";

interface MainLayoutProps {
  children: React.ReactNode;
}

interface BreadcrumbSegment {
  label: string;
  to?: string;
}

const CLASS_SUBPAGE_LABELS: Record<string, string> = {
  document: "Tài liệu",
  members: "Thành viên",
  activity: "Hoạt động",
  fund: "Quỹ lớp",
  emulation: "Thi đua",
  absent: "Nghỉ phép",
  diagram: "Sơ đồ lớp",
};

function getClassSubpage(pathname: string): string {
  const parts = pathname.split("/").filter(Boolean);
  // /class/:classId/:subpage
  return parts[2] || "document";
}

function buildBreadcrumbs(
  pathname: string,
  classId?: string,
  className?: string,
): BreadcrumbSegment[] {
  if (pathname === "/") return [{ label: "Học liệu mở" }];
  if (pathname.startsWith("/groups")) return [{ label: "Nhóm học" }];
  if (pathname.startsWith("/favorites")) return [{ label: "Đã lưu" }];
  if (pathname.startsWith("/friends")) return [{ label: "Cộng đồng" }];
  if (pathname.startsWith("/change-password")) {
    return [
      { label: "Hồ sơ cá nhân", to: "/profile" },
      { label: "Đổi mật khẩu" },
    ];
  }
  if (pathname.startsWith("/profile/")) {
    return [
      { label: "Cộng đồng", to: "/friends" },
      { label: "Hồ sơ thành viên" },
    ];
  }
  if (pathname.startsWith("/profile")) return [{ label: "Hồ sơ cá nhân" }];
  if (pathname.startsWith("/class/") && classId) {
    const subKey = getClassSubpage(pathname);
    return [
      { label: "Nhóm học", to: "/groups" },
      { label: className || `Lớp #${classId}`, to: `/class/${classId}/document` },
      { label: CLASS_SUBPAGE_LABELS[subKey] || "Tài liệu" },
    ];
  }
  return [{ label: "Class Management" }];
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

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  useEffect(() => {
    const handleRefresh = () => refresh();
    window.addEventListener("refreshHomeClasses", handleRefresh);
    return () => window.removeEventListener("refreshHomeClasses", handleRefresh);
  }, [refresh]);

  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      } else if (e.key === "Escape" && isMobileNavOpen) {
        setIsMobileNavOpen(false);
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, [isMobileNavOpen]);

  const myClasses = useMemo(() => classes || [], [classes]);
  const joinedCount = useMemo(
    () => myClasses.filter((c) => c.status === ClassStatus.JOINED).length,
    [myClasses],
  );
  const currentClass = useMemo(
    () => myClasses.find((item) => String(item.id) === classId),
    [myClasses, classId],
  );
  const isGroupsPage = location.pathname.startsWith("/groups");

  const breadcrumbs = useMemo(
    () => buildBreadcrumbs(location.pathname, classId, currentClass?.name),
    [location.pathname, classId, currentClass?.name],
  );

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const primaryNav = useMemo(
    () => [
      { label: "Học liệu", to: "/", icon: Icons.Home, end: true },
      {
        label: "Nhóm học",
        to: "/groups",
        icon: Icons.BookOpen,
        badge: joinedCount > 0 ? joinedCount : undefined,
        end: false,
      },
      { label: "Đã lưu", to: "/favorites", icon: Icons.Bookmark, end: false },
      { label: "Cộng đồng", to: "/friends", icon: Icons.Users, end: false },
    ],
    [joinedCount],
  );

  const mobileTabs = useMemo(
    () => [
      { label: "Học liệu", to: "/", icon: Icons.Home, active: location.pathname === "/" },
      {
        label: "Nhóm học",
        to: "/groups",
        icon: Icons.BookOpen,
        active:
          location.pathname.startsWith("/groups") ||
          location.pathname.startsWith("/class/"),
      },
      {
        label: "Đã lưu",
        to: "/favorites",
        icon: Icons.Bookmark,
        active: location.pathname.startsWith("/favorites"),
      },
      {
        label: "Cộng đồng",
        to: "/friends",
        icon: Icons.Users,
        active: location.pathname.startsWith("/friends"),
      },
      {
        label: "Hồ sơ",
        to: "/profile",
        icon: Icons.User,
        active:
          location.pathname.startsWith("/profile") ||
          location.pathname.startsWith("/change-password"),
      },
    ],
    [location.pathname],
  );

  const commandItems = useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = [
      {
        id: "nav-home",
        group: "Điều hướng",
        label: "Học liệu mở",
        hint: "Trang chủ",
        icon: <Icons.Home size={16} />,
        keywords: "home hoc lieu tim kiem tai lieu",
        onSelect: () => navigate("/"),
      },
      {
        id: "nav-groups",
        group: "Điều hướng",
        label: "Nhóm học & Lớp học",
        hint: `${joinedCount} lớp`,
        icon: <Icons.BookOpen size={16} />,
        keywords: "groups lop hoc nhom hoc",
        onSelect: () => navigate("/groups"),
      },
      {
        id: "nav-favorites",
        group: "Điều hướng",
        label: "Tài liệu đã lưu",
        icon: <Icons.Bookmark size={16} />,
        keywords: "favorites bookmark yeu thich da luu",
        onSelect: () => navigate("/favorites"),
      },
      {
        id: "nav-friends",
        group: "Điều hướng",
        label: "Cộng đồng & Bạn bè",
        icon: <Icons.Users size={16} />,
        keywords: "friends cong dong ban be",
        onSelect: () => navigate("/friends"),
      },
      {
        id: "nav-profile",
        group: "Điều hướng",
        label: "Hồ sơ cá nhân",
        icon: <Icons.User size={16} />,
        keywords: "profile ho so tai khoan",
        onSelect: () => navigate("/profile"),
      },
    ];

    if (classId) {
      const moduleItems: Array<{ key: string; label: string; icon: React.ReactNode }> = [
        { key: "document", label: "Tài liệu lớp học", icon: <Icons.Folder size={16} /> },
        { key: "members", label: "Thành viên lớp học", icon: <Icons.Users size={16} /> },
        { key: "activity", label: "Hoạt động & Rèn luyện", icon: <Icons.Calendar size={16} /> },
        { key: "fund", label: "Quỹ lớp & Thu chi", icon: <Icons.Wallet size={16} /> },
        { key: "emulation", label: "Thi đua & Xếp hạng", icon: <Icons.Trophy size={16} /> },
        { key: "absent", label: "Đơn xin nghỉ phép", icon: <Icons.Clock size={16} /> },
        { key: "diagram", label: "Sơ đồ lớp & Điểm danh", icon: <Icons.Map size={16} /> },
      ];
      for (const m of moduleItems) {
        items.push({
          id: `cls-mod-${m.key}`,
          group: currentClass?.name || `Lớp #${classId}`,
          label: m.label,
          icon: m.icon,
          onSelect: () => navigate(`/class/${classId}/${m.key}`),
        });
      }
    }

    for (const c of myClasses) {
      const isPending = c.status !== ClassStatus.JOINED;
      items.push({
        id: `cls-${c.id}`,
        group: "Lớp học của tôi",
        label: c.name,
        hint: isPending ? "Chờ duyệt" : `#${c.code}`,
        icon: isPending ? <Icons.Lock size={16} /> : <Icons.AcademicCap size={16} />,
        keywords: c.code,
        onSelect: () => {
          if (isPending) {
            showToast(
              "Yêu cầu tham gia của bạn đang chờ chủ nhóm duyệt.",
              ToastType.WARNING,
            );
          } else {
            navigate(`/class/${c.id}/document`);
          }
        },
      });
    }

    if (isAuthenticated) {
      items.push(
        {
          id: "act-create-class",
          group: "Thao tác nhanh",
          label: "Tạo lớp học mới",
          icon: <Icons.Plus size={16} />,
          keywords: "create new class tao lop",
          onSelect: () => setIsCreateModalOpen(true),
        },
        {
          id: "act-join-class",
          group: "Thao tác nhanh",
          label: "Tham gia lớp bằng mã",
          icon: <Icons.LogIn size={16} />,
          keywords: "join code tham gia ma lop",
          onSelect: () => setIsJoinModalOpen(true),
        },
        {
          id: "act-password",
          group: "Thao tác nhanh",
          label: "Đổi mật khẩu",
          icon: <Icons.Key size={16} />,
          keywords: "password doi mat khau",
          onSelect: () => navigate("/change-password"),
        },
      );
    }

    items.push({
      id: "act-theme",
      group: "Thao tác nhanh",
      label: theme === "light" ? "Chuyển sang giao diện tối" : "Chuyển sang giao diện sáng",
      icon: theme === "light" ? <Icons.Moon size={16} /> : <Icons.Sun size={16} />,
      keywords: "theme dark light giao dien sang toi",
      onSelect: toggleTheme,
    });

    return items;
  }, [
    navigate,
    joinedCount,
    classId,
    currentClass?.name,
    myClasses,
    isAuthenticated,
    theme,
    toggleTheme,
    showToast,
  ]);

  const sidebarContent = (isDrawer: boolean) => {
    const compact = !isDrawer && isCollapsed;

    return (
      <div className="flex h-full flex-col bg-surface">
        {/* Brand row */}
        <div
          className={cn(
            "flex h-14 shrink-0 items-center border-b border-border px-3",
            compact ? "justify-center" : "justify-between gap-2",
          )}
        >
          <Link
            to="/"
            onClick={() => {
              setIsMobileNavOpen(false);
              if (location.pathname === "/") {
                window.dispatchEvent(new Event("refreshHomeClasses"));
              }
            }}
            className="flex min-w-0 items-center gap-2.5 text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-accent-ink">
              <Icons.AcademicCap size={18} />
            </span>
            {!compact && (
              <span translate="no" className="truncate text-sm font-semibold tracking-tight">
                Class Management
              </span>
            )}
          </Link>

          {isDrawer ? (
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(false)}
              aria-label="Đóng menu điều hướng"
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-ink-2 hover:bg-surface-subtle hover:text-ink"
            >
              <Icons.X size={18} />
            </button>
          ) : (
            !compact && (
              <button
                type="button"
                onClick={() => setIsCollapsed(true)}
                aria-label="Thu gọn thanh bên"
                title="Thu gọn thanh bên"
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-surface-subtle hover:text-ink"
              >
                <Icons.Columns size={16} />
              </button>
            )
          )}
        </div>

        {/* Navigation scroll area */}
        <nav
          aria-label="Điều hướng chính"
          className="custom-scrollbar flex-1 overflow-y-auto px-2.5 py-3"
        >
          {compact && (
            <div className="mb-2 flex justify-center">
              <button
                type="button"
                onClick={() => setIsCollapsed(false)}
                aria-label="Mở rộng thanh bên"
                title="Mở rộng thanh bên"
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-ink-3 hover:bg-surface-subtle hover:text-ink"
              >
                <Icons.ChevronRight size={16} />
              </button>
            </div>
          )}

          {!compact && (
            <div className="mb-1.5 px-2.5 text-[11px] font-semibold tracking-wider text-ink-3 uppercase">
              Khám phá
            </div>
          )}

          <ul className="space-y-0.5">
            {primaryNav.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    title={compact ? item.label : undefined}
                    onClick={() => setIsMobileNavOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors duration-150",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                        compact && "justify-center px-0",
                        isActive
                          ? "bg-accent-soft text-accent-text"
                          : "text-ink-2 hover:bg-surface-subtle hover:text-ink",
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          size={18}
                          className={cn(
                            "shrink-0",
                            isActive ? "text-accent-text" : "text-ink-3",
                          )}
                        />
                        {!compact && (
                          <>
                            <span className="min-w-0 flex-1 truncate">{item.label}</span>
                            {item.badge != null && (
                              <span
                                className={cn(
                                  "rounded-full px-1.5 py-0.5 text-[11px] font-medium tabular-nums leading-none",
                                  isActive
                                    ? "bg-accent/15 text-accent-text"
                                    : "bg-surface-subtle text-ink-2",
                                )}
                              >
                                {item.badge}
                              </span>
                            )}
                          </>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>

          {/* Quick class switcher */}
          <div className="mt-6">
            {!compact ? (
              <div className="mb-1.5 flex items-center justify-between px-2.5">
                <span className="text-[11px] font-semibold tracking-wider text-ink-3 uppercase">
                  Lớp học của tôi
                </span>
                {isAuthenticated && (
                  <DropdownMenu
                    align="right"
                    trigger={({ onClick, "aria-expanded": expanded, "aria-haspopup": haspopup }) => (
                      <button
                        type="button"
                        onClick={onClick}
                        aria-expanded={expanded}
                        aria-haspopup={haspopup}
                        aria-label="Tạo hoặc tham gia lớp học"
                        title="Tạo hoặc tham gia lớp"
                        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-surface-subtle hover:text-ink"
                      >
                        <Icons.Plus size={14} />
                      </button>
                    )}
                    items={[
                      {
                        id: "create",
                        label: "Tạo lớp mới",
                        icon: <Icons.Plus size={15} />,
                        onSelect: () => {
                          setIsMobileNavOpen(false);
                          setIsCreateModalOpen(true);
                        },
                      },
                      {
                        id: "join",
                        label: "Tham gia bằng mã",
                        icon: <Icons.LogIn size={15} />,
                        onSelect: () => {
                          setIsMobileNavOpen(false);
                          setIsJoinModalOpen(true);
                        },
                      },
                    ]}
                  />
                )}
              </div>
            ) : (
              <div className="mx-3 my-3 border-t border-border" />
            )}

            {myClasses.length === 0 ? (
              !compact && (
                <div className="px-2.5 py-2 text-xs text-ink-3">
                  Chưa có lớp học nào.
                </div>
              )
            ) : (
              <ul className="space-y-0.5">
                {myClasses.slice(0, 8).map((item) => {
                  const isPending = item.status !== ClassStatus.JOINED;
                  const isActive = classId === String(item.id);
                  const rowClasses = cn(
                    "flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-sm transition-colors duration-150",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    compact && "justify-center px-0",
                    isActive
                      ? "bg-surface-subtle font-medium text-ink"
                      : "text-ink-2 hover:bg-surface-subtle hover:text-ink",
                  );

                  const inner = (
                    <>
                      {isPending ? (
                        <Icons.Lock size={15} className="shrink-0 text-warning-text" />
                      ) : (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-2 shrink-0 rounded-full",
                            isActive ? "bg-accent" : "bg-border-strong",
                          )}
                        />
                      )}
                      {!compact && (
                        <>
                          <span className="min-w-0 flex-1 truncate">{item.name}</span>
                          {isPending && (
                            <span className="shrink-0 text-[10px] font-medium text-warning-text">
                              Chờ
                            </span>
                          )}
                        </>
                      )}
                    </>
                  );

                  return (
                    <li key={item.id}>
                      {isPending ? (
                        <button
                          type="button"
                          title={compact ? `${item.name} (Chờ duyệt)` : item.name}
                          onClick={() => {
                            setIsMobileNavOpen(false);
                            showToast(
                              "Yêu cầu tham gia của bạn đang chờ chủ nhóm duyệt.",
                              ToastType.WARNING,
                            );
                          }}
                          className={rowClasses}
                        >
                          {inner}
                        </button>
                      ) : (
                        <Link
                          to={`/class/${item.id}/document`}
                          title={compact ? item.name : undefined}
                          onClick={() => setIsMobileNavOpen(false)}
                          className={rowClasses}
                        >
                          {inner}
                        </Link>
                      )}
                    </li>
                  );
                })}
                {!compact && myClasses.length > 8 && (
                  <li>
                    <Link
                      to="/groups"
                      onClick={() => setIsMobileNavOpen(false)}
                      className="flex h-8 items-center gap-2 rounded-lg px-2.5 text-xs font-medium text-accent-text hover:bg-accent-soft"
                    >
                      <span>Xem tất cả ({myClasses.length})</span>
                      <Icons.ArrowRight size={12} />
                    </Link>
                  </li>
                )}
              </ul>
            )}
          </div>
        </nav>

        {/* Footer account menu */}
        <div className="shrink-0 border-t border-border p-2.5">
          {isAuthenticated && user ? (
            <DropdownMenu
              align="left"
              side="top"
              className="flex w-full min-w-0"
              menuClassName="w-56 max-w-[calc(100vw-2rem)]"
              header={
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {user.displayName}
                  </p>
                  <p className="truncate text-xs text-ink-2">@{user.username}</p>
                </div>
              }
              trigger={({ onClick, "aria-expanded": expanded, "aria-haspopup": haspopup }) => (
                <button
                  type="button"
                  onClick={onClick}
                  aria-expanded={expanded}
                  aria-haspopup={haspopup}
                  aria-label="Menu tài khoản"
                  className={cn(
                    "flex w-full min-w-0 overflow-hidden cursor-pointer items-center gap-2.5 rounded-lg p-1.5 text-left transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    compact && "justify-center",
                  )}
                >
                  <Avatar
                    src={user.avatarUrl ?? undefined}
                    name={user.displayName || user.username || "U"}
                    size="sm"
                  />
                  {!compact && (
                    <>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-ink">
                          {user.displayName}
                        </p>
                        <p className="truncate text-xs text-ink-2">
                          @{user.username}
                        </p>
                      </div>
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
                    setIsMobileNavOpen(false);
                    navigate("/profile");
                  },
                },
                {
                  id: "password",
                  label: "Đổi mật khẩu",
                  icon: <Icons.Key size={16} />,
                  onSelect: () => {
                    setIsMobileNavOpen(false);
                    navigate("/change-password");
                  },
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
              size="md"
              fullWidth
              onClick={() => navigate("/login")}
              leftIcon={<Icons.User size={16} />}
            >
              {!compact && "Đăng nhập"}
            </Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      {/* Skip link for keyboard users */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-accent-ink focus:shadow-md"
      >
        Chuyển đến nội dung chính
      </a>

      {/* Desktop grounded sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden border-r border-border bg-surface transition-[width] duration-200 lg:block",
          isCollapsed ? "w-16" : "w-64",
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {isMobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-scrim"
            onClick={() => setIsMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative h-full w-72 max-w-[85vw] border-r border-border bg-surface shadow-lg">
            {sidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main shell column */}
      <div
        className={cn(
          "flex min-h-dvh flex-col transition-[padding-left] duration-200",
          isCollapsed ? "lg:pl-16" : "lg:pl-64",
        )}
      >
        {/* Sticky solid top bar */}
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(true)}
              aria-label="Mở menu điều hướng"
              className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-ink hover:bg-surface-subtle lg:hidden"
            >
              <Icons.Menu size={18} />
            </button>

            <nav aria-label="Đường dẫn trang" className="min-w-0 flex-1">
              <ol className="flex min-w-0 items-center gap-1.5 text-sm">
                {breadcrumbs.map((seg, idx) => {
                  const isLast = idx === breadcrumbs.length - 1;
                  return (
                    <li
                      key={`${seg.label}-${idx}`}
                      className={cn(
                        "flex min-w-0 items-center gap-1.5",
                        !isLast && "hidden sm:flex",
                      )}
                    >
                      {idx > 0 && (
                        <Icons.ChevronRight
                          size={14}
                          className="hidden shrink-0 text-ink-3 sm:block"
                        />
                      )}
                      {seg.to && !isLast ? (
                        <Link
                          to={seg.to}
                          className="max-w-44 truncate text-ink-2 transition-colors hover:text-ink"
                        >
                          {seg.label}
                        </Link>
                      ) : (
                        <span
                          aria-current={isLast ? "page" : undefined}
                          className="truncate font-semibold text-ink"
                        >
                          {seg.label}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Quick jump / Command Palette trigger */}
            <button
              type="button"
              onClick={() => setIsCommandOpen(true)}
              aria-label="Mở tìm kiếm nhanh (Ctrl+K)"
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface-subtle px-2.5 text-sm text-ink-2 transition-colors hover:border-border-strong hover:text-ink sm:min-w-44 sm:justify-between sm:px-3"
            >
              <span className="inline-flex items-center gap-2">
                <Icons.Search size={15} className="shrink-0" />
                <span className="hidden sm:inline">Tìm nhanh…</span>
              </span>
              <kbd className="hidden rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-3 sm:inline-block">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "light"
                  ? "Chuyển sang giao diện tối"
                  : "Chuyển sang giao diện sáng"
              }
              title={theme === "light" ? "Giao diện tối" : "Giao diện sáng"}
              className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-ink-2 transition-colors hover:bg-surface-subtle hover:text-ink"
            >
              {theme === "light" ? <Icons.Moon size={17} /> : <Icons.Sun size={17} />}
            </button>

            {isAuthenticated && isGroupsPage && (
              <div className="hidden items-center gap-2 sm:flex">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsJoinModalOpen(true)}
                  leftIcon={<Icons.LogIn size={15} />}
                >
                  Tham gia
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsCreateModalOpen(true)}
                  leftIcon={<Icons.Plus size={15} />}
                >
                  Tạo lớp
                </Button>
              </div>
            )}
          </div>
        </header>

        {/* Page body */}
        <main
          id="main"
          className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 pb-24 sm:px-6 md:pb-10"
        >
          {children}
        </main>
      </div>

      {/* Mobile docked bottom navigation bar */}
      <nav
        aria-label="Điều hướng di động"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface md:hidden"
      >
        <ul className="grid grid-cols-5">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <li key={tab.to}>
                <Link
                  to={tab.to}
                  aria-current={tab.active ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-medium transition-colors",
                    tab.active ? "text-accent-text" : "text-ink-2",
                  )}
                >
                  <Icon size={20} />
                  <span className="truncate">{tab.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <CommandPalette
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
        items={commandItems}
      />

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
