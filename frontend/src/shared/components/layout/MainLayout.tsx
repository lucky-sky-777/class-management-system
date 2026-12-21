import React, { useEffect, useMemo, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useParams } from "react-router-dom";
import { ToolbarButton as LGToolbarButton } from "@/components/lg";
import { Icons } from "@shared/components/icons";
import {
  Avatar,
  Badge,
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
  // Deprecated modules (backend/domain/deprecated)
  // activity: "Hoạt động",
  // fund: "Quỹ lớp",
  // emulation: "Thi đua",
  // absent: "Nghỉ phép",
  // diagram: "Sơ đồ lớp",
};

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => Array.from(w)[0] || "")
    .join("")
    .toUpperCase();
}

function getClassSubpage(pathname: string): string {
  const parts = pathname.split("/").filter(Boolean);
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
      { label: className || `Nhóm #${classId}`, to: `/class/${classId}/document` },
      { label: CLASS_SUBPAGE_LABELS[subKey] || "Tài liệu" },
    ];
  }
  return [{ label: "iClass" }];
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
  const [scrolled, setScrolled] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

  const handleToggleSidebar = () => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setIsMobileNavOpen((prev) => !prev);
    } else {
      setIsCollapsed((prev) => !prev);
    }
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
        icon: <Icons.Home size={17} />,
        keywords: "home hoc lieu tim kiem tai lieu",
        onSelect: () => navigate("/"),
      },
      {
        id: "nav-groups",
        group: "Điều hướng",
        label: "Nhóm học",
        hint: `${joinedCount} nhóm`,
        icon: <Icons.BookOpen size={17} />,
        keywords: "groups lop hoc nhom hoc",
        onSelect: () => navigate("/groups"),
      },
      {
        id: "nav-favorites",
        group: "Điều hướng",
        label: "Tài liệu đã lưu",
        icon: <Icons.Bookmark size={17} />,
        keywords: "favorites bookmark yeu thich da luu",
        onSelect: () => navigate("/favorites"),
      },
      {
        id: "nav-friends",
        group: "Điều hướng",
        label: "Cộng đồng & Bạn bè",
        icon: <Icons.Users size={17} />,
        keywords: "friends cong dong ban be",
        onSelect: () => navigate("/friends"),
      },
      {
        id: "nav-profile",
        group: "Điều hướng",
        label: "Hồ sơ cá nhân",
        icon: <Icons.User size={17} />,
        keywords: "profile ho so tai khoan",
        onSelect: () => navigate("/profile"),
      },
    ];

    if (classId) {
      const moduleItems: Array<{ key: string; label: string; icon: React.ReactNode }> = [
        { key: "document", label: "Tài liệu nhóm học", icon: <Icons.Folder size={17} /> },
        { key: "members", label: "Thành viên nhóm học", icon: <Icons.Users size={17} /> },
        // Deprecated modules (backend/domain/deprecated)
        // { key: "activity", label: "Hoạt động & Rèn luyện", icon: <Icons.Calendar size={17} /> },
        // { key: "fund", label: "Quỹ lớp & Thu chi", icon: <Icons.Wallet size={17} /> },
        // { key: "emulation", label: "Thi đua & Xếp hạng", icon: <Icons.Trophy size={17} /> },
        // { key: "absent", label: "Đơn xin nghỉ phép", icon: <Icons.Clock size={17} /> },
        // { key: "diagram", label: "Sơ đồ lớp & Điểm danh", icon: <Icons.Map size={17} /> },
      ];
      for (const m of moduleItems) {
        items.push({
          id: `cls-mod-${m.key}`,
          group: currentClass?.name || `Nhóm #${classId}`,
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
        group: "Nhóm học của tôi",
        label: c.name,
        hint: isPending ? "Chờ duyệt" : c.code,
        icon: isPending ? <Icons.Lock size={17} /> : <Icons.AcademicCap size={17} />,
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
          label: "Tạo nhóm học mới",
          icon: <Icons.Plus size={17} />,
          keywords: "create new class tao lop",
          onSelect: () => setIsCreateModalOpen(true),
        },
        {
          id: "act-join-class",
          group: "Thao tác nhanh",
          label: "Tham gia nhóm bằng mã",
          icon: <Icons.LogIn size={17} />,
          keywords: "join code tham gia ma lop",
          onSelect: () => setIsJoinModalOpen(true),
        },
        {
          id: "act-password",
          group: "Thao tác nhanh",
          label: "Đổi mật khẩu",
          icon: <Icons.Key size={17} />,
          keywords: "password doi mat khau",
          onSelect: () => navigate("/change-password"),
        },
      );
    }

    items.push({
      id: "act-theme",
      group: "Thao tác nhanh",
      label: theme === "light" ? "Chuyển sang giao diện tối" : "Chuyển sang giao diện sáng",
      icon: theme === "light" ? <Icons.Moon size={17} /> : <Icons.Sun size={17} />,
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

  const displayName = user?.displayName || user?.username || "Người dùng";

  const sidebarContent = (isDrawer: boolean) => {
    const compact = !isDrawer && isCollapsed;

    return (
      <div className="flex h-full flex-col bg-surface">
        {/* Top Brand Row */}
        <div
          className={cn(
            "flex h-toolbar shrink-0 items-center border-b border-hairline px-3",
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
            className="flex min-w-0 items-center gap-2 rounded-ui-control px-1.5 py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-ui-control bg-accent-fill text-accent-ink">
              <Icons.AcademicCap size={16} />
            </span>
            {!compact && (
              <span
                translate="no"
                className="truncate text-ui-title-3 font-semibold text-ink"
              >
                iClass
              </span>
            )}
          </Link>

          {isDrawer && (
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(false)}
              aria-label="Đóng thanh điều hướng"
              className="lg-press lg-hit inline-flex size-7 cursor-pointer items-center justify-center rounded-pill text-ink-2 hover:bg-ink/[0.06] hover:text-ink"
            >
              <Icons.X size={16} />
            </button>
          )}
        </div>

        {/* Navigation Body */}
        <div className="flex flex-1 flex-col overflow-y-auto overscroll-contain px-2.5 py-3">
          <div className="space-y-1">
            {!compact && (
              <div className="lg-sidebar__section-title">Khám phá</div>
            )}
            <nav aria-label="Điều hướng chính" className="grid grid-cols-1 gap-0.5">
              {primaryNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    title={compact ? item.label : undefined}
                    onClick={() => setIsMobileNavOpen(false)}
                    className={cn(
                      "lg-sidebar__item w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong",
                      compact && "justify-center px-0",
                    )}
                  >
                    <Icon size={18} />
                    {!compact && (
                      <>
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.badge !== undefined && item.badge > 0 && (
                          <span className="shrink-0 rounded bg-ink/[0.06] px-1.5 py-0.5 text-ui-caption font-medium tabular-nums text-ink-2">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            {/* Classes Quick Access */}
            <div className="pt-2">
              {!compact ? (
                <div className="lg-sidebar__section-title flex items-center justify-between">
                  <span>Nhóm học ({myClasses.length})</span>
                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileNavOpen(false);
                        setIsCreateModalOpen(true);
                      }}
                      title="Tạo nhóm học mới"
                      aria-label="Tạo nhóm học mới"
                      className="cursor-pointer rounded p-0.5 text-ink-3 hover:bg-ink/[0.06] hover:text-ink"
                    >
                      <Icons.Plus size={14} />
                    </button>
                  )}
                </div>
              ) : (
                <div className="mx-2 my-3 border-t border-hairline" />
              )}

              {myClasses.length === 0 ? (
                !compact && (
                  <div className="space-y-1 px-2.5 py-1.5">
                    <p className="text-ui-caption text-ink-3">
                      Chưa tham gia nhóm học nào
                    </p>
                    {isAuthenticated && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsMobileNavOpen(false);
                          setIsJoinModalOpen(true);
                        }}
                        className="cursor-pointer text-ui-caption font-medium text-accent-strong hover:underline"
                      >
                        + Tham gia bằng mã
                      </button>
                    )}
                  </div>
                )
              ) : (
                <div className="grid grid-cols-1 gap-0.5">
                  {myClasses.slice(0, 8).map((item) => {
                    const isPending = item.status !== ClassStatus.JOINED;
                    const isActive = classId === String(item.id);
                    const inner = (
                      <>
                        {isPending ? (
                          <Icons.Lock size={15} className="shrink-0 text-warning-text" />
                        ) : (
                          <span className="flex size-5 shrink-0 items-center justify-center rounded bg-surface-3 text-ui-caption font-semibold text-ink-2">
                            {getInitials(item.name)}
                          </span>
                        )}
                        {!compact && (
                          <>
                            <span className="min-w-0 flex-1 truncate">{item.name}</span>
                            {isPending && (
                              <span className="shrink-0 rounded bg-warning/[0.14] px-1.5 py-0.5 text-ui-caption font-medium text-warning-text">
                                Chờ
                              </span>
                            )}
                          </>
                        )}
                      </>
                    );

                    return isPending ? (
                      <button
                        key={item.id}
                        type="button"
                        title={compact ? `${item.name} (Chờ duyệt)` : item.name}
                        onClick={() => {
                          setIsMobileNavOpen(false);
                          showToast(
                            "Yêu cầu tham gia của bạn đang chờ chủ nhóm duyệt.",
                            ToastType.WARNING,
                          );
                        }}
                        className={cn(
                          "lg-sidebar__item w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong",
                          compact && "justify-center px-0",
                        )}
                      >
                        {inner}
                      </button>
                    ) : (
                      <Link
                        key={item.id}
                        to={`/class/${item.id}/document`}
                        aria-current={isActive ? "page" : undefined}
                        title={compact ? item.name : undefined}
                        onClick={() => setIsMobileNavOpen(false)}
                        className={cn(
                          "lg-sidebar__item w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong",
                          compact && "justify-center px-0",
                        )}
                      >
                        {inner}
                      </Link>
                    );
                  })}

                  {!compact && myClasses.length > 8 && (
                    <Link
                      to="/groups"
                      onClick={() => setIsMobileNavOpen(false)}
                      className="cursor-pointer px-2.5 py-1.5 text-left text-ui-caption font-medium text-accent-strong hover:underline"
                    >
                      Xem tất cả {myClasses.length} nhóm →
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Bottom Account Links */}
        <div className="grid shrink-0 grid-cols-1 gap-0.5 border-t border-hairline p-2.5">
          {isAuthenticated ? (
            <>
              <NavLink
                to="/profile"
                end
                title={compact ? "Hồ sơ cá nhân" : undefined}
                onClick={() => setIsMobileNavOpen(false)}
                className={cn(
                  "lg-sidebar__item w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong",
                  compact && "justify-center px-0",
                )}
              >
                <Icons.User size={18} />
                {!compact && <span className="truncate">Hồ sơ cá nhân</span>}
              </NavLink>
              <NavLink
                to="/change-password"
                title={compact ? "Đổi mật khẩu" : undefined}
                onClick={() => setIsMobileNavOpen(false)}
                className={cn(
                  "lg-sidebar__item w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong",
                  compact && "justify-center px-0",
                )}
              >
                <Icons.Key size={18} />
                {!compact && <span className="truncate">Đổi mật khẩu</span>}
              </NavLink>
            </>
          ) : (
            <Link
              to="/login"
              title={compact ? "Đăng nhập" : undefined}
              onClick={() => setIsMobileNavOpen(false)}
              className={cn(
                "lg-sidebar__item w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong",
                compact && "justify-center px-0",
              )}
            >
              <Icons.LogIn size={18} />
              {!compact && <span className="truncate">Đăng nhập</span>}
            </Link>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      data-density="product"
      className="lg-root flex min-h-dvh bg-canvas text-ink"
    >
      {/* Skip link for keyboard users */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-tooltip focus:rounded-ui-control focus:bg-accent-fill focus:px-4 focus:py-2 focus:text-ui-callout focus:font-medium focus:text-accent-ink focus:shadow-elev-2"
      >
        Chuyển đến nội dung chính
      </a>

      {/* Mobile Scrim */}
      {isMobileNavOpen && (
        <div
          className="fixed inset-0 z-nav bg-scrim lg:hidden"
          onClick={() => setIsMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Desktop Sidebar */}
      <aside
        aria-label="Thanh điều hướng chính"
        className={cn(
          "hidden shrink-0 border-r border-hairline bg-surface transition-[width] duration-base ease-lg-out lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col",
          isCollapsed ? "w-sidebar-collapsed" : "w-sidebar",
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      <aside
        aria-label="Thanh điều hướng di động"
        className={cn(
          "fixed inset-y-0 left-0 z-nav flex w-sidebar max-w-[85vw] flex-col border-r border-hairline bg-surface transition-[transform,opacity] duration-base ease-lg-out lg:hidden",
          isMobileNavOpen
            ? "translate-x-0 opacity-100"
            : "-translate-x-full opacity-0 pointer-events-none",
        )}
      >
        {sidebarContent(true)}
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Toolbar */}
        <header
          className="lg-toolbar justify-between gap-3"
          data-scrolled={scrolled ? "" : undefined}
        >
          {/* Leading: Sidebar Toggle + Breadcrumbs */}
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <LGToolbarButton
              onClick={handleToggleSidebar}
              aria-expanded={isMobileNavOpen || !isCollapsed}
              aria-label="Bật hoặc tắt thanh điều hướng"
              className="lg-hit cursor-pointer"
            >
              <Icons.Menu size={18} />
            </LGToolbarButton>

            <nav
              aria-label="Vị trí hiện tại"
              className="flex min-w-0 items-center gap-1 text-ui-callout"
            >
              {breadcrumbs.map((seg, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={`${seg.label}-${idx}`}>
                    {idx > 0 && (
                      <Icons.ChevronRight
                        size={13}
                        className="hidden shrink-0 text-ink-3 sm:block"
                      />
                    )}
                    {seg.to && !isLast ? (
                      <Link
                        to={seg.to}
                        className="hidden max-w-[140px] cursor-pointer truncate rounded px-1.5 py-0.5 font-medium text-ink-2 transition-colors hover:bg-ink/[0.05] hover:text-ink sm:block sm:max-w-[200px]"
                      >
                        {seg.label}
                      </Link>
                    ) : (
                      <span
                        aria-current={isLast ? "page" : undefined}
                        className={
                          isLast
                            ? "max-w-[180px] truncate px-1 font-semibold text-ink sm:max-w-xs"
                            : "hidden max-w-[140px] truncate px-1 text-ink-2 sm:block"
                        }
                      >
                        {seg.label}
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          {/* Trailing: Command Palette + Quick Add + Theme + Account */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsCommandOpen(true)}
              aria-label="Mở bảng tìm kiếm nhanh"
              className="hidden h-8 w-52 cursor-pointer items-center justify-between gap-2 rounded-ui-control border border-hairline-strong bg-canvas-subtle px-2.5 text-ui-callout text-ink-2 transition-colors hover:bg-ink/[0.05] hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong md:flex lg:w-64"
            >
              <span className="flex items-center gap-2 truncate">
                <Icons.Search size={15} className="shrink-0 text-ink-3" />
                <span className="truncate">Tìm nhanh…</span>
              </span>
              <kbd className="rounded border border-hairline bg-surface px-1.5 py-0.5 font-mono text-ui-caption text-ink-3">
                Ctrl K
              </kbd>
            </button>

            <div className="md:hidden">
              <LGToolbarButton
                onClick={() => setIsCommandOpen(true)}
                aria-label="Tìm nhanh"
                className="lg-hit cursor-pointer"
              >
                <Icons.Search size={18} />
              </LGToolbarButton>
            </div>

            {isAuthenticated && isGroupsPage && (
              <div className="hidden items-center gap-1.5 sm:flex">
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
                  Tạo nhóm
                </Button>
              </div>
            )}

            <div className="flex items-center gap-0.5">
              {isAuthenticated && (
                <DropdownMenu
                  align="right"
                  menuClassName="w-56"
                  trigger={({ onClick, "aria-expanded": expanded, "aria-haspopup": haspopup }) => (
                    <LGToolbarButton
                      onClick={onClick}
                      aria-haspopup={haspopup}
                      aria-expanded={expanded}
                      aria-label="Tạo hoặc tham gia nhóm học"
                      pressed={expanded}
                      className="lg-hit cursor-pointer"
                    >
                      <Icons.Plus size={18} />
                    </LGToolbarButton>
                  )}
                  items={[
                    {
                      id: "join",
                      label: "Tham gia bằng mã",
                      icon: <Icons.LogIn size={17} />,
                      onSelect: () => setIsJoinModalOpen(true),
                    },
                    {
                      id: "create",
                      label: "Tạo nhóm học mới",
                      icon: <Icons.Plus size={17} />,
                      onSelect: () => setIsCreateModalOpen(true),
                    },
                  ]}
                />
              )}

              <LGToolbarButton
                onClick={toggleTheme}
                aria-label={
                  theme === "dark"
                    ? "Chuyển sang giao diện sáng"
                    : "Chuyển sang giao diện tối"
                }
                title={theme === "dark" ? "Giao diện sáng" : "Giao diện tối"}
                className="lg-hit cursor-pointer"
              >
                {theme === "dark" ? <Icons.Sun size={18} /> : <Icons.Moon size={18} />}
              </LGToolbarButton>
            </div>

            {isAuthenticated && user ? (
              <DropdownMenu
                align="right"
                menuClassName="w-64 p-1.5"
                header={
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={user.avatarUrl ?? undefined}
                      name={displayName}
                      size="lg"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-ui-headline text-ink">
                        {displayName}
                      </p>
                      <p className="truncate text-ui-caption text-ink-2">
                        @{user.username}
                      </p>
                      <div className="mt-1">
                        <Badge variant="neutral">Thành viên</Badge>
                      </div>
                    </div>
                  </div>
                }
                trigger={({ onClick, "aria-expanded": expanded, "aria-haspopup": haspopup }) => (
                  <button
                    type="button"
                    onClick={onClick}
                    aria-haspopup={haspopup}
                    aria-expanded={expanded}
                    aria-label="Mở menu tài khoản người dùng"
                    className="lg-hit flex cursor-pointer items-center gap-2 rounded-ui-control p-1 pr-2 transition-colors duration-fast hover:bg-ink/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                  >
                    <Avatar
                      src={user.avatarUrl ?? undefined}
                      name={displayName}
                      size="sm"
                    />
                    <span className="hidden max-w-[130px] truncate text-ui-subhead font-medium text-ink lg:block">
                      {displayName}
                    </span>
                    <Icons.ChevronDown
                      size={14}
                      className="hidden text-ink-3 lg:block"
                    />
                  </button>
                )}
                items={[
                  {
                    id: "profile",
                    label: "Hồ sơ cá nhân",
                    icon: <Icons.User size={17} />,
                    onSelect: () => navigate("/profile"),
                  },
                  {
                    id: "password",
                    label: "Đổi mật khẩu",
                    icon: <Icons.Key size={17} />,
                    onSelect: () => navigate("/change-password"),
                  },
                  {
                    id: "logout",
                    label: "Đăng xuất",
                    icon: <Icons.LogOut size={17} />,
                    variant: "danger",
                    onSelect: handleLogout,
                  },
                ]}
              />
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/login")}
                leftIcon={<Icons.User size={15} />}
              >
                Đăng nhập
              </Button>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main
          id="main"
          className="mx-auto w-full max-w-[1440px] flex-1 px-app py-app pb-24 md:pb-10"
        >
          {children}
        </main>
      </div>

      {/* Mobile Docked Bottom Navigation (< 768px) */}
      <nav aria-label="Điều hướng nhanh" className="lg-tabbar">
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              aria-current={tab.active ? "page" : undefined}
              className="lg-tabbar__tab cursor-pointer"
            >
              <Icon size={20} />
              <span className="truncate">{tab.label}</span>
            </Link>
          );
        })}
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
