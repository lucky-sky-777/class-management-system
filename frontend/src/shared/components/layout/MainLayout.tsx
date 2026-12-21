import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  Avatar,
  Icons,
  LinkAdapterProvider,
  Menu,
  SmartLink,
  type LinkAdapter,
} from "@/components/lg";
import { cn } from "@/lib/cn";
import { useAuth } from "@features/auth";
import { useHome } from "@features/home/hooks/useHome";
import { CreateClassModal } from "@features/home/components/CreateClassModal";
import { JoinClassModal } from "@features/home/components/JoinClassModal";
import { useToastStore, useUIStore } from "@app/store";
import { ClassStatus, ToastType } from "@shared/domain/enums";
import { Button } from "@shared/components/ui";

const RouterLink: LinkAdapter = ({ href, ...props }) => <Link to={href} {...props} />;

interface MainLayoutProps {
  children: React.ReactNode;
}

const CLASS_SUBPAGE_LABELS: Record<string, string> = {
  document: "Tài liệu",
  activity: "Hoạt động",
  diagram: "Sơ đồ & Điểm danh",
  absent: "Nghỉ phép",
  emulation: "Thi đua",
  fund: "Quỹ lớp",
  members: "Thành viên",
};

const CLASS_NAV_GROUPS = [
  {
    title: "Học tập",
    items: [
      { key: "document", label: "Tài liệu", icon: Icons.Folder },
      { key: "activity", label: "Hoạt động", icon: Icons.Calendar },
    ],
  },
  {
    title: "Quản lý lớp",
    items: [
      { key: "diagram", label: "Sơ đồ & Điểm danh", icon: Icons.Map },
      { key: "absent", label: "Nghỉ phép", icon: Icons.Clock },
      { key: "emulation", label: "Thi đua", icon: Icons.Trophy },
      { key: "fund", label: "Quỹ lớp", icon: Icons.Wallet },
      { key: "members", label: "Thành viên", icon: Icons.Users },
    ],
  },
];

function getClassSubpageKey(pathname: string): string {
  const match = pathname.match(/\/class\/[^/]+\/([^/?#]+)/);
  return match?.[1] ?? "document";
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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const myClasses = useMemo(() => classes || [], [classes]);
  const joinedCount = useMemo(
    () => myClasses.filter((c) => c.status === ClassStatus.JOINED).length,
    [myClasses],
  );
  const currentClass = myClasses.find((item) => String(item.id) === classId);
  const isClassPage = location.pathname.startsWith("/class/") && Boolean(classId);
  const classSubKey = isClassPage ? getClassSubpageKey(location.pathname) : "";

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const primaryNav = useMemo(
    () => [
      {
        label: "Khám phá",
        href: "/",
        icon: Icons.Home,
        active: location.pathname === "/",
      },
      {
        label: "Lớp học",
        href: "/groups",
        icon: Icons.BookOpen,
        badge: joinedCount > 0 ? joinedCount : undefined,
        active: location.pathname.startsWith("/groups"),
      },
      {
        label: "Đã lưu",
        href: "/favorites",
        icon: Icons.Heart,
        active: location.pathname.startsWith("/favorites"),
      },
      {
        label: "Mạng lưới",
        href: "/friends",
        icon: Icons.UserPlus,
        active: location.pathname.startsWith("/friends"),
      },
    ],
    [location.pathname, joinedCount],
  );

  const breadcrumbs = useMemo(() => {
    if (isClassPage && classId) {
      return [
        { label: "Lớp học", href: "/groups" },
        {
          label: currentClass?.name || "Không gian lớp",
          href: `/class/${classId}/document`,
        },
        {
          label: CLASS_SUBPAGE_LABELS[classSubKey] || "Tài liệu",
          href: undefined,
        },
      ];
    }
    if (location.pathname === "/") return [{ label: "Khám phá học liệu", href: undefined }];
    if (location.pathname.startsWith("/groups")) return [{ label: "Lớp học", href: undefined }];
    if (location.pathname.startsWith("/favorites")) return [{ label: "Đã lưu", href: undefined }];
    if (location.pathname.startsWith("/friends")) return [{ label: "Mạng lưới", href: undefined }];
    if (location.pathname.startsWith("/profile")) return [{ label: "Hồ sơ cá nhân", href: undefined }];
    if (location.pathname.startsWith("/change-password")) {
      return [
        { label: "Hồ sơ cá nhân", href: "/profile" },
        { label: "Bảo mật & Mật khẩu", href: undefined },
      ];
    }
    return [{ label: "Class Management", href: undefined }];
  }, [isClassPage, classId, currentClass?.name, classSubKey, location.pathname]);

  const closeMobile = () => setMobileOpen(false);

  return (
    <LinkAdapterProvider component={RouterLink}>
      <SmartLink
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-tooltip focus:rounded-ui-control focus:bg-ink focus:px-4 focus:py-2 focus:text-ui-callout focus:text-canvas"
      >
        Chuyển đến nội dung chính
      </SmartLink>

      <div
        className="lg-root ws-shell"
        data-density="product"
        data-sidebar={collapsed ? "collapsed" : "expanded"}
        data-sidebar-open={mobileOpen ? "" : undefined}
      >
        <aside className="ws-sidebar" aria-label="Điều hướng chính">
          <div className="flex h-13 shrink-0 items-center justify-between gap-2 border-b border-hairline px-3.5">
            <Link
              to="/"
              onClick={() => {
                closeMobile();
                if (location.pathname === "/") {
                  window.dispatchEvent(new Event("refreshHomeClasses"));
                }
              }}
              className="flex min-w-0 items-center gap-2.5 text-ink"
            >
              <span className="grid size-7 shrink-0 place-items-center rounded-ui-control bg-accent-fill text-accent-ink">
                <Icons.AcademicCap size={16} />
              </span>
              <span
                translate="no"
                className="ws-sidebar-hide-collapsed truncate text-ui-headline"
              >
                Class Management
              </span>
            </Link>

            <button
              type="button"
              className="ws-icon-btn lg-hit lg:hidden"
              aria-label="Đóng menu điều hướng"
              onClick={closeMobile}
            >
              <Icons.X size={18} />
            </button>
          </div>

          <nav className="custom-scrollbar flex-1 space-y-5 overflow-y-auto px-2.5 py-3">
            {isClassPage && classId ? (
              <>
                <div className="space-y-1">
                  <Link
                    to="/groups"
                    onClick={closeMobile}
                    title={collapsed ? "Tất cả lớp học" : undefined}
                    className="ws-nav-item"
                  >
                    <Icons.ArrowLeft />
                    <span className="ws-sidebar-hide-collapsed truncate">
                      Tất cả lớp học
                    </span>
                  </Link>
                  <div className="ws-sidebar-hide-collapsed px-2.5 pt-2 pb-1">
                    <p className="truncate text-ui-headline text-ink">
                      {currentClass?.name || "Lớp học"}
                    </p>
                    {currentClass?.code && (
                      <p className="font-mono text-ui-caption tabular-nums text-ink-2">
                        #{currentClass.code}
                      </p>
                    )}
                  </div>
                </div>

                {CLASS_NAV_GROUPS.map((group) => (
                  <div key={group.title} role="group" aria-label={group.title}>
                    <div className="ws-sidebar-hide-collapsed px-2.5 pb-1.5 text-ui-caption font-medium text-ink-3">
                      {group.title}
                    </div>
                    <ul className="space-y-0.5">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const active = classSubKey === item.key;
                        return (
                          <li key={item.key}>
                            <Link
                              to={`/class/${classId}/${item.key}`}
                              onClick={closeMobile}
                              aria-current={active ? "page" : undefined}
                              title={collapsed ? item.label : undefined}
                              className="ws-nav-item"
                            >
                              <Icon />
                              <span className="ws-sidebar-hide-collapsed truncate">
                                {item.label}
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}

                <div className="border-t border-hairline pt-3">
                  <div className="ws-sidebar-hide-collapsed px-2.5 pb-1.5 text-ui-caption font-medium text-ink-3">
                    Điều hướng chung
                  </div>
                  <ul className="space-y-0.5">
                    {primaryNav.map((item) => {
                      const Icon = item.icon;
                      return (
                        <li key={item.href}>
                          <Link
                            to={item.href}
                            onClick={closeMobile}
                            aria-current={item.active ? "page" : undefined}
                            title={collapsed ? item.label : undefined}
                            className="ws-nav-item"
                          >
                            <Icon />
                            <span className="ws-sidebar-hide-collapsed flex-1 truncate">
                              {item.label}
                            </span>
                            {item.badge != null && (
                              <span className="ws-sidebar-hide-collapsed text-ui-caption tabular-nums text-ink-3">
                                {item.badge}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </>
            ) : (
              <>
                <div role="group" aria-label="Không gian làm việc">
                  <div className="ws-sidebar-hide-collapsed px-2.5 pb-1.5 text-ui-caption font-medium text-ink-3">
                    Không gian
                  </div>
                  <ul className="space-y-0.5">
                    {primaryNav.map((item) => {
                      const Icon = item.icon;
                      return (
                        <li key={item.href}>
                          <Link
                            to={item.href}
                            onClick={closeMobile}
                            aria-current={item.active ? "page" : undefined}
                            title={collapsed ? item.label : undefined}
                            className="ws-nav-item"
                          >
                            <Icon />
                            <span className="ws-sidebar-hide-collapsed flex-1 truncate">
                              {item.label}
                            </span>
                            {item.badge != null && (
                              <span className="ws-sidebar-hide-collapsed rounded-pill bg-surface-2 px-1.5 py-0.5 text-ui-caption leading-none tabular-nums text-ink-2">
                                {item.badge}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {myClasses.length > 0 && (
                  <div role="group" aria-label="Lớp của tôi">
                    <div className="ws-sidebar-hide-collapsed flex items-center justify-between px-2.5 pb-1.5">
                      <span className="text-ui-caption font-medium text-ink-3">
                        Lớp của tôi
                      </span>
                      {isAuthenticated && (
                        <button
                          type="button"
                          onClick={() => {
                            closeMobile();
                            setIsCreateModalOpen(true);
                          }}
                          aria-label="Tạo lớp mới"
                          title="Tạo lớp mới"
                          className="rounded-ui-control p-0.5 text-ink-3 hover:bg-surface-2 hover:text-ink"
                        >
                          <Icons.Plus size={14} />
                        </button>
                      )}
                    </div>
                    <ul className="space-y-0.5">
                      {myClasses.slice(0, 12).map((item) => {
                        const isPending = item.status !== ClassStatus.JOINED;
                        const active = classId === String(item.id);
                        return (
                          <li key={item.id}>
                            {isPending ? (
                              <button
                                type="button"
                                title={collapsed ? `${item.name} (Chờ duyệt)` : undefined}
                                onClick={() => {
                                  closeMobile();
                                  showToast(
                                    "Yêu cầu tham gia của bạn đang chờ chủ nhóm duyệt.",
                                    ToastType.WARNING,
                                  );
                                }}
                                className="ws-nav-item w-full text-left"
                              >
                                <Icons.Lock />
                                <span className="ws-sidebar-hide-collapsed flex-1 truncate">
                                  {item.name}
                                </span>
                                <span className="ws-sidebar-hide-collapsed size-1.5 shrink-0 rounded-pill bg-warning" />
                              </button>
                            ) : (
                              <Link
                                to={`/class/${item.id}/document`}
                                onClick={closeMobile}
                                aria-current={active ? "page" : undefined}
                                title={collapsed ? item.name : undefined}
                                className="ws-nav-item"
                              >
                                <Icons.Users />
                                <span className="ws-sidebar-hide-collapsed truncate">
                                  {item.name}
                                </span>
                              </Link>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </>
            )}
          </nav>

          <div className="space-y-1.5 border-t border-hairline p-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === "light" ? "Chuyển sang giao diện tối" : "Chuyển sang giao diện sáng"}
              aria-label={theme === "light" ? "Chuyển sang giao diện tối" : "Chuyển sang giao diện sáng"}
              className="ws-nav-item w-full text-left"
            >
              {theme === "light" ? <Icons.Moon /> : <Icons.Sun />}
              <span className="ws-sidebar-hide-collapsed truncate">
                {theme === "light" ? "Giao diện tối" : "Giao diện sáng"}
              </span>
            </button>

            {isAuthenticated && user ? (
              <Menu
                align="start"
                label="Menu tài khoản"
                trigger={(props) => (
                  <button
                    type="button"
                    {...props}
                    aria-label="Menu tài khoản"
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-ui-control px-2 py-1.5 text-left transition-colors duration-fast hover:bg-surface-2",
                      collapsed && "lg:justify-center lg:px-0",
                    )}
                  >
                    <Avatar
                      src={user.avatarUrl ?? undefined}
                      name={user.displayName || user.username || "U"}
                      size={24}
                    />
                    <span className="ws-sidebar-hide-collapsed min-w-0 flex-1">
                      <span className="block truncate text-ui-callout font-medium text-ink">
                        {user.displayName}
                      </span>
                      <span className="block truncate text-ui-caption text-ink-2">
                        @{user.username}
                      </span>
                    </span>
                    <Icons.More
                      size={16}
                      className="ws-sidebar-hide-collapsed shrink-0 text-ink-3"
                    />
                  </button>
                )}
                items={[
                  {
                    label: "Hồ sơ cá nhân",
                    icon: <Icons.User size={18} />,
                    onSelect: () => {
                      closeMobile();
                      navigate("/profile");
                    },
                  },
                  {
                    label: "Bảo mật & Mật khẩu",
                    icon: <Icons.Key size={18} />,
                    onSelect: () => {
                      closeMobile();
                      navigate("/change-password");
                    },
                  },
                  {
                    label: "Đăng xuất",
                    icon: <Icons.LogOut size={18} />,
                    destructive: true,
                    separatorBefore: true,
                    onSelect: handleLogout,
                  },
                ]}
              />
            ) : (
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                onClick={() => navigate("/login")}
                leftIcon={<Icons.User size={15} />}
              >
                <span className="ws-sidebar-hide-collapsed">Đăng nhập</span>
              </Button>
            )}
          </div>
        </aside>

        {mobileOpen && (
          <div
            className="fixed inset-0 z-overlay bg-scrim lg:hidden"
            onClick={closeMobile}
            aria-hidden="true"
          />
        )}

        <div className="ws-main">
          <header className="ws-topbar">
            <button
              type="button"
              className="ws-icon-btn lg-hit lg:hidden"
              aria-label="Mở menu điều hướng"
              onClick={() => setMobileOpen(true)}
            >
              <Icons.Menu size={18} />
            </button>

            <button
              type="button"
              className="ws-icon-btn hidden lg:inline-grid"
              aria-label={collapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
              aria-pressed={collapsed}
              onClick={() => setCollapsed((c) => !c)}
            >
              <Icons.Columns size={18} />
            </button>

            <nav aria-label="Đường dẫn trang" className="min-w-0 flex-1 overflow-hidden">
              <ol className="flex items-center gap-1.5 whitespace-nowrap text-ui-callout">
                {breadcrumbs.map((crumb, idx) => {
                  const isLast = idx === breadcrumbs.length - 1;
                  return (
                    <li
                      key={`${crumb.label}-${idx}`}
                      className={cn(
                        "flex min-w-0 items-center gap-1.5",
                        !isLast && "hidden sm:flex",
                      )}
                    >
                      {idx > 0 && (
                        <Icons.ChevronRight
                          size={14}
                          className="shrink-0 text-ink-3"
                        />
                      )}
                      {crumb.href && !isLast ? (
                        <Link
                          to={crumb.href}
                          className="max-w-44 truncate text-ink-2 hover:text-ink hover:underline"
                        >
                          {crumb.label}
                        </Link>
                      ) : (
                        <span
                          aria-current={isLast ? "page" : undefined}
                          className="truncate font-semibold text-ink"
                        >
                          {crumb.label}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>

            {isAuthenticated && (
              <div className="flex shrink-0 items-center gap-1.5">
                {!location.pathname.startsWith("/groups") && (
                  <Menu
                    align="end"
                    label="Thao tác lớp học nhanh"
                    trigger={(props) => (
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Icons.Plus size={14} />}
                        {...props}
                      >
                        <span className="hidden sm:inline">Lớp học</span>
                      </Button>
                    )}
                    items={[
                      {
                        label: "Tham gia bằng mã lớp",
                        icon: <Icons.LogIn size={16} />,
                        onSelect: () => setIsJoinModalOpen(true),
                      },
                      {
                        label: "Tạo lớp học mới",
                        icon: <Icons.Plus size={16} />,
                        onSelect: () => setIsCreateModalOpen(true),
                      },
                    ]}
                  />
                )}

                <Link
                  to="/profile"
                  aria-label="Hồ sơ cá nhân"
                  className="ml-1 hidden rounded-pill focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong sm:inline-flex"
                >
                  <Avatar
                    src={user?.avatarUrl ?? undefined}
                    name={user?.displayName || user?.username || "U"}
                    size={32}
                  />
                </Link>
              </div>
            )}
          </header>

          <main
            id="main"
            className="mx-auto w-full max-w-wide flex-1 px-4 pt-5 pb-24 sm:px-6 md:pb-10"
          >
            {children}
          </main>
        </div>

        <nav className="ws-bottom-nav" aria-label="Điều hướng di động">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                to={item.href}
                aria-current={item.active ? "page" : undefined}
                className="ws-bottom-nav__item"
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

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
    </LinkAdapterProvider>
  );
};
