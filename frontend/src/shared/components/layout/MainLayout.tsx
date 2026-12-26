import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useMatches, useNavigate, useParams, type UIMatch } from "react-router-dom";
import { classDocumentsPath, paths } from "@app/router/paths";
import { ToolbarButton as LGToolbarButton } from "@/components/lg";
import { useTheme } from "@/hooks/useTheme";
import { getSystemSettings, useSystemSettings } from "@features/settings/systemSettings";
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
import { useToastStore } from "@app/store";
import { ClassStatus, ToastType } from "@shared/domain/enums";
import { cn } from "@/lib/cn";
import { classTabs } from "./classTabs";

interface MainLayoutProps {
  children: React.ReactNode;
}

interface BreadcrumbSegment {
  label: string;
  to?: string;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => Array.from(w)[0] || "")
    .join("")
    .toUpperCase();
}

function buildBreadcrumbs(matches: UIMatch[], className?: string): BreadcrumbSegment[] {
  const crumbs: BreadcrumbSegment[] = [];
  for (const { id, params, handle, pathname } of matches) {
    if (id === "class" && params.classId) {
      crumbs.push({
        label: className || `Nhóm #${params.classId}`,
        to: classDocumentsPath(params.classId),
      });
      continue;
    }
    if (id === "user-profile") {
      crumbs.push({ label: "Cộng đồng", to: paths.friends });
    }
    const meta = handle as { title?: string; breadcrumb?: string } | undefined;
    const label = meta?.breadcrumb ?? meta?.title;
    if (label) crumbs.push({ label, to: pathname });
  }
  return crumbs;
}

export const MainLayout = ({ children }: MainLayoutProps) => {
  const navigate = useNavigate();
  const matches = useMatches();
  const pageId = matches.at(-1)?.id;
  const { classId } = useParams<{ classId: string }>();
  const { user, isAuthenticated, logout } = useAuth();
  const { classes, refresh } = useHome();

  const { theme, toggleTheme } = useTheme();
  const { settings } = useSystemSettings();
  const showToast = useToastStore((state) => state.showToast);

  const [isCollapsed, setIsCollapsed] = useState(
    () => !getSystemSettings().sidebarDefaultOpen,
  );
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const desktopAccountMenuRef = useRef<HTMLDivElement>(null);
  const mobileAccountMenuRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  useEffect(() => {
    if (!switcherOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setSwitcherOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [switcherOpen]);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inDesktop = desktopAccountMenuRef.current?.contains(target) ?? false;
      const inMobile = mobileAccountMenuRef.current?.contains(target) ?? false;
      if (!inDesktop && !inMobile) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [accountMenuOpen]);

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
      if (
        settings.enableCommandPaletteShortcut &&
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k"
      ) {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        if (accountMenuOpen) setAccountMenuOpen(false);
        else if (switcherOpen) setSwitcherOpen(false);
        else if (isMobileNavOpen) setIsMobileNavOpen(false);
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, [accountMenuOpen, isMobileNavOpen, switcherOpen, settings.enableCommandPaletteShortcut]);

  const myClasses = useMemo(() => classes || [], [classes]);
  const joinedCount = useMemo(
    () => myClasses.filter((c) => c.status === ClassStatus.JOINED).length,
    [myClasses],
  );
  const currentClass = useMemo(
    () => myClasses.find((item) => String(item.id) === classId),
    [myClasses, classId],
  );
  const isClassList = pageId === "class-list";
  const breadcrumbs = buildBreadcrumbs(matches, currentClass?.name);

  const handleLogout = async () => {
    await logout();
    navigate(paths.login);
  };

  const handleToggleSidebar = () => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setIsMobileNavOpen((prev) => !prev);
    } else {
      setIsCollapsed((prev) => !prev);
    }
  };

  const primaryNav = [
    { id: "home", label: "Trang chủ", to: paths.home, icon: Icons.Home, end: true },
    { id: "documents", label: "Tài liệu", to: paths.documents, icon: Icons.Document, end: true },
    {
      id: "classes",
      label: "Nhóm học",
      to: paths.classes,
      icon: Icons.BookOpen,
      badge: joinedCount > 0 ? joinedCount : undefined,
      end: true,
    },
    { id: "favorites", label: "Đã lưu", to: paths.favorites, icon: Icons.Bookmark, end: false },
    { id: "friends", label: "Cộng đồng", to: paths.friends, icon: Icons.Users, end: false },
  ];

  const mobileTabs = primaryNav.map((tab) => ({
    ...tab,
    active: matches.some(({ id }) => id === tab.id),
  }));

  const commandItems = useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = [
      {
        id: "nav-home",
        group: "Điều hướng",
        label: "Trang chủ",
        hint: "Tìm kiếm",
        icon: <Icons.Home size={17} />,
        keywords: "home trang chu tim kiem",
        onSelect: () => navigate(paths.home),
      },
      {
        id: "nav-documents",
        group: "Điều hướng",
        label: "Tài liệu",
        hint: "Thư viện",
        icon: <Icons.Document size={17} />,
        keywords: "documents hoc lieu tai lieu",
        onSelect: () => navigate(paths.documents),
      },
      {
        id: "nav-classes",
        group: "Điều hướng",
        label: "Nhóm học",
        hint: `${joinedCount} nhóm`,
        icon: <Icons.BookOpen size={17} />,
        keywords: "groups lop hoc nhom hoc",
        onSelect: () => navigate(paths.classes),
      },
      {
        id: "nav-favorites",
        group: "Điều hướng",
        label: "Tài liệu đã lưu",
        icon: <Icons.Bookmark size={17} />,
        keywords: "favorites bookmark yeu thich da luu",
        onSelect: () => navigate(paths.favorites),
      },
      {
        id: "nav-friends",
        group: "Điều hướng",
        label: "Cộng đồng & Bạn bè",
        icon: <Icons.Users size={17} />,
        keywords: "friends cong dong ban be",
        onSelect: () => navigate(paths.friends),
      },
      {
        id: "nav-profile",
        group: "Điều hướng",
        label: "Hồ sơ cá nhân",
        icon: <Icons.User size={17} />,
        keywords: "profile ho so tai khoan",
        onSelect: () => navigate(paths.profile),
      },
      {
        id: "nav-settings",
        group: "Điều hướng",
        label: "Cài đặt hệ thống",
        hint: "Giao diện",
        icon: <Icons.Settings size={17} />,
        keywords: "settings cai dat giao dien mau nhan mat do",
        onSelect: () => navigate(paths.settings),
      },
    ];

    if (classId) {
      for (const tab of classTabs) {
        items.push({
          id: `cls-mod-${tab.id}`,
          group: currentClass?.name || `Nhóm #${classId}`,
          label: `${tab.label} nhóm học`,
          icon: <tab.icon size={17} />,
          onSelect: () => navigate(tab.path(classId)),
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
            navigate(classDocumentsPath(c.id));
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
          onSelect: () => navigate(paths.password),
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
  const secondaryIdentity =
    user?.email || (user?.username ? `@${user.username}` : "");
  const isAccountRouteActive =
    pageId === "my-profile" ||
    pageId === "profile" ||
    pageId === "password" ||
    pageId === "settings";

  const sidebarContent = (isDrawer: boolean) => {
    const compact = !isDrawer && isCollapsed;

    return (
      <div className="flex h-full flex-col bg-surface">
        {/* Top Brand / Class Workspace Switcher */}
        <div
          ref={isDrawer ? undefined : switcherRef}
          className={cn(
            "relative flex h-toolbar shrink-0 items-center border-b border-hairline px-3",
            compact ? "justify-center" : "justify-between gap-2",
          )}
        >
          {currentClass && !isDrawer && !compact ? (
            <button
              type="button"
              onClick={() => setSwitcherOpen((prev) => !prev)}
              aria-expanded={switcherOpen}
              aria-haspopup="listbox"
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-ui-control px-1.5 py-1 text-left transition-colors hover:bg-ink/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-ui-control bg-accent-fill text-ui-caption font-semibold text-accent-ink">
                {getInitials(currentClass.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-ui-headline leading-tight text-ink">
                  {currentClass.name}
                </span>
                <span className="block truncate font-mono text-ui-caption text-ink-3">
                  {currentClass.code}
                </span>
              </span>
              <Icons.ChevronDown size={14} className="shrink-0 text-ink-3" />
            </button>
          ) : (
            <Link
              to={paths.home}
              onClick={() => {
                setIsMobileNavOpen(false);
                if (pageId === "home") {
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
          )}

          {switcherOpen && currentClass && !isDrawer && !compact && (
            <div
              role="listbox"
              aria-label="Chuyển nhanh nhóm học"
              className="absolute top-full right-2 left-2 z-popover mt-1.5 max-h-80 overflow-y-auto rounded-ui-card border border-hairline-strong bg-surface p-1.5 shadow-elev-2"
            >
              <button
                type="button"
                onClick={() => {
                  setSwitcherOpen(false);
                  navigate(paths.classes);
                }}
                className="flex w-full cursor-pointer items-center gap-2 rounded-ui-control px-2.5 py-2 text-left text-ui-callout font-medium text-ink-2 hover:bg-ink/[0.05] hover:text-ink"
              >
                <Icons.Home size={15} />
                <span>Không gian cá nhân</span>
              </button>
              <div className="my-1 border-t border-hairline" />
              <div className="px-2.5 py-1 text-ui-caption font-semibold text-ink-3">
                Nhóm học ({myClasses.length})
              </div>
              {myClasses.map((cls) => {
                const isCurrent = String(cls.id) === String(classId);
                const isPending = cls.status !== ClassStatus.JOINED;
                return (
                  <button
                    key={cls.id}
                    type="button"
                    role="option"
                    aria-selected={isCurrent}
                    onClick={() => {
                      setSwitcherOpen(false);
                      if (isPending) {
                        showToast(
                          "Yêu cầu tham gia của bạn đang chờ chủ nhóm duyệt.",
                          ToastType.WARNING,
                        );
                      } else {
                        navigate(classDocumentsPath(cls.id));
                      }
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-2.5 rounded-ui-control px-2.5 py-1.5 text-left transition-colors",
                      isCurrent
                        ? "bg-accent/[0.1] text-accent-strong"
                        : "text-ink hover:bg-ink/[0.05]",
                    )}
                  >
                    <span className="flex size-6 shrink-0 items-center justify-center rounded bg-surface-3 text-ui-caption font-semibold text-ink-2">
                      {getInitials(cls.name)}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-ui-callout font-medium">
                      {cls.name}
                    </span>
                    {isCurrent && (
                      <Icons.Check size={14} className="shrink-0 text-accent-strong" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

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
                        {settings.showNavCounts &&
                          item.badge !== undefined &&
                          item.badge > 0 && (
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
                        to={classDocumentsPath(item.id)}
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
                      to={paths.classes}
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

        {/* Sticky Bottom Account Menu */}
        <div
          ref={isDrawer ? mobileAccountMenuRef : desktopAccountMenuRef}
          className={cn(
            "relative shrink-0 border-t border-hairline p-2.5",
            isDrawer && "pb-safe",
          )}
        >
          {isAuthenticated && user ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setSwitcherOpen(false);
                  setAccountMenuOpen((prev) => !prev);
                }}
                aria-haspopup="menu"
                aria-expanded={accountMenuOpen}
                aria-label="Mở menu tài khoản người dùng"
                title={compact ? displayName : undefined}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-2.5 rounded-ui-control px-2 py-2 text-left transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong",
                  compact && "justify-center px-0",
                  accountMenuOpen || isAccountRouteActive
                    ? "bg-ink/[0.06]"
                    : "hover:bg-ink/[0.05]",
                )}
              >
                <Avatar
                  src={user.avatarUrl ?? undefined}
                  name={displayName}
                  size="sm"
                />
                {!compact && (
                  <>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-ui-subhead font-semibold leading-tight text-ink">
                        {displayName}
                      </p>
                      {secondaryIdentity && (
                        <p className="mt-0.5 truncate text-ui-caption leading-tight text-ink-2">
                          {secondaryIdentity}
                        </p>
                      )}
                    </div>
                    {accountMenuOpen ? (
                      <Icons.ChevronDown size={16} className="shrink-0 text-ink-3" />
                    ) : (
                      <Icons.ChevronUp size={16} className="shrink-0 text-ink-3" />
                    )}
                  </>
                )}
              </button>

              {accountMenuOpen && (
                <div
                  role="menu"
                  aria-label="Tài khoản người dùng"
                  className={cn(
                    "lg-menu absolute bottom-full z-popover mb-2 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-ui-card border border-hairline-strong bg-surface p-1.5 shadow-elev-2",
                    compact ? "left-2 w-64" : "inset-x-2.5",
                  )}
                >
                  <div className="flex items-center gap-3 border-b border-hairline px-2 py-2.5">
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
                        {secondaryIdentity}
                      </p>
                      <div className="mt-1">
                        <Badge variant="neutral">Thành viên</Badge>
                      </div>
                    </div>
                  </div>

                  {/* Mobile-only quick actions moved out of the cramped top bar */}
                  <div className="pt-1.5 sm:hidden">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        setIsMobileNavOpen(false);
                        setIsJoinModalOpen(true);
                      }}
                      className="lg-menu__item cursor-pointer"
                    >
                      <Icons.LogIn size={17} />
                      <span>Tham gia bằng mã</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        setIsMobileNavOpen(false);
                        setIsCreateModalOpen(true);
                      }}
                      className="lg-menu__item cursor-pointer"
                    >
                      <Icons.Plus size={17} />
                      <span>Tạo nhóm học mới</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        toggleTheme();
                      }}
                      className="lg-menu__item cursor-pointer"
                    >
                      {theme === "dark" ? (
                        <Icons.Sun size={17} />
                      ) : (
                        <Icons.Moon size={17} />
                      )}
                      <span>
                        {theme === "dark" ? "Giao diện sáng" : "Giao diện tối"}
                      </span>
                    </button>
                    <div className="lg-menu__sep" role="separator" />
                  </div>

                  <div className="pt-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        setIsMobileNavOpen(false);
                        navigate(paths.profile);
                      }}
                      className="lg-menu__item cursor-pointer"
                    >
                      <Icons.User size={17} />
                      <span>Hồ sơ cá nhân</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        setIsMobileNavOpen(false);
                        navigate(paths.settings);
                      }}
                      className="lg-menu__item cursor-pointer"
                    >
                      <Icons.Settings size={17} />
                      <span>Cài đặt hệ thống</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        setIsMobileNavOpen(false);
                        navigate(paths.password);
                      }}
                      className="lg-menu__item cursor-pointer"
                    >
                      <Icons.Key size={17} />
                      <span>Đổi mật khẩu</span>
                    </button>
                  </div>

                  <div className="lg-menu__sep" role="separator" />

                  <button
                    type="button"
                    role="menuitem"
                    data-destructive=""
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setIsMobileNavOpen(false);
                      void handleLogout();
                    }}
                    className="lg-menu__item cursor-pointer"
                  >
                    <Icons.LogOut size={17} />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <Link
              to={paths.login}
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
          className="fixed inset-0 z-overlay bg-scrim lg:hidden"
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
          "fixed inset-y-0 left-0 flex w-sidebar max-w-[85vw] flex-col border-r border-hairline bg-surface transition-[transform,opacity] duration-base ease-lg-out lg:hidden",
          isMobileNavOpen
            ? "z-overlay translate-x-0 opacity-100"
            : "z-nav -translate-x-full opacity-0 pointer-events-none",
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
                const isParent = idx === breadcrumbs.length - 2;
                const itemVisibility = isLast
                  ? "flex min-w-0 items-center gap-1"
                  : isParent
                    ? "hidden min-w-0 items-center gap-1 sm:flex"
                    : "hidden min-w-0 items-center gap-1 xl:flex";
                const chevronVisibility = isLast
                  ? "hidden shrink-0 text-ink-3 sm:block"
                  : "hidden shrink-0 text-ink-3 xl:block";
                return (
                  <React.Fragment key={`${seg.label}-${idx}`}>
                    {idx > 0 && (
                      <Icons.ChevronRight
                        size={13}
                        className={chevronVisibility}
                      />
                    )}
                    <span className={itemVisibility}>
                      {seg.to && !isLast ? (
                        <Link
                          to={seg.to}
                          title={seg.label}
                          className="max-w-44 cursor-pointer truncate rounded px-1.5 py-0.5 font-medium text-ink-2 transition-colors hover:bg-ink/[0.05] hover:text-ink"
                        >
                          {seg.label}
                        </Link>
                      ) : (
                        <span
                          title={seg.label}
                          aria-current={isLast ? "page" : undefined}
                          className={
                            isLast
                              ? "min-w-0 truncate px-1 font-semibold text-ink"
                              : "max-w-44 truncate px-1 text-ink-2"
                          }
                        >
                          {seg.label}
                        </span>
                      )}
                    </span>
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

            {isAuthenticated && isClassList && (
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

            <div className="hidden items-center gap-0.5 sm:flex">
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

            {!isAuthenticated && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(paths.login)}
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
          className={cn(
            "mx-auto w-full max-w-[1440px] flex-1 px-app py-app pb-24 md:pb-10",
            pageId === "home" && "flex flex-col items-center justify-center",
          )}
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
