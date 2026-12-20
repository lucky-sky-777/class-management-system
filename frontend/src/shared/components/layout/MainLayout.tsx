import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  AppContent,
  AppShell,
  Button,
  Icons,
  LinkAdapterProvider,
  Menu,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  Tooltip,
  type AppNavSection,
} from "@/components/lg";
import { useAuth } from "@features/auth";
import { useHome } from "@features/home/hooks/useHome";
import { CreateClassModal } from "@features/home/pages/CreateClass";
import { JoinClassModal } from "@features/home/pages/JoinClass";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import { Avatar } from "@shared/components/ui/Avatar";

interface MainLayoutProps {
  children: React.ReactNode;
}

const getInitialTheme = (): "light" | "dark" => {
  if (typeof window === "undefined") return "light";
  const saved = localStorage.getItem("lg-theme") || localStorage.getItem("theme");
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

export const MainLayout = ({ children }: MainLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { classId } = useParams<{ classId: string }>();
  const { user, isAuthenticated, logout } = useAuth();
  const { classes, refresh } = useHome();
  const showToast = useToastStore((state) => state.showToast);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(getInitialTheme);

  useEffect(() => {
    const handleRefresh = () => {
      refresh();
    };
    window.addEventListener("refreshHomeClasses", handleRefresh);
    return () => window.removeEventListener("refreshHomeClasses", handleRefresh);
  }, [refresh]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("lg-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const myClasses = useMemo(() => classes || [], [classes]);
  const isClassPage = location.pathname.includes("/class/") && Boolean(classId);
  const currentClass = myClasses.find((item) => String(item.id) === classId);
  const isGroupSection =
    location.pathname.startsWith("/groups") || location.pathname.startsWith("/class");

  const pageTitle = useMemo(() => {
    if (isClassPage) return currentClass ? currentClass.name : "Lớp học";
    if (location.pathname === "/") return "Trang chủ";
    if (location.pathname.startsWith("/groups")) return "Nhóm học";
    if (location.pathname.startsWith("/friends")) return "Bạn bè";
    if (location.pathname.startsWith("/favorites")) return "Yêu thích";
    if (location.pathname.startsWith("/profile")) return "Hồ sơ";
    if (location.pathname.startsWith("/change-password")) return "Đổi mật khẩu";
    return "Class Management";
  }, [isClassPage, currentClass, location.pathname]);

  const currentHref = useMemo(() => {
    if (isClassPage && classId) return `/class/${classId}/document`;
    if (location.pathname.startsWith("/profile")) return "/profile";
    return location.pathname;
  }, [isClassPage, classId, location.pathname]);

  const navSections = useMemo<AppNavSection[]>(() => {
    const sections: AppNavSection[] = [
      {
        items: [
          { label: "Trang chủ", href: "/", icon: Icons.Home, tab: true },
          { label: "Nhóm học", href: "/groups", icon: Icons.AcademicCap, tab: true },
          { label: "Bạn bè", href: "/friends", icon: Icons.UserPlus, tab: true },
          { label: "Yêu thích", href: "/favorites", icon: Icons.Heart, tab: true },
          { label: "Hồ sơ", href: "/profile", icon: Icons.User, tab: true },
        ],
      },
    ];

    if (isGroupSection && myClasses.length > 0) {
      sections.push({
        title: "Lớp đã tham gia",
        items: myClasses.map((item) => {
          const isPending = item.status !== "JOINED";
          return {
            label: item.name,
            href: `/class/${item.id}/document`,
            icon: item.privacy === "PUBLIC" ? Icons.Globe : Icons.Lock,
            muted: isPending,
            badge: isPending ? "Chờ" : undefined,
            onClick: isPending
              ? () =>
                  showToast(
                    "Yêu cầu tham gia của bạn đang chờ chủ nhóm duyệt.",
                    ToastType.WARNING,
                  )
              : undefined,
          };
        }),
      });
    }

    return sections;
  }, [isGroupSection, myClasses, showToast]);

  const brand = (
    <button
      type="button"
      className="flex items-center gap-2.5 text-left"
      onClick={() => {
        if (location.pathname === "/") {
          window.dispatchEvent(new Event("refreshHomeClasses"));
        } else {
          navigate("/");
        }
      }}
    >
      <span className="grid size-7 shrink-0 place-items-center rounded-ui-control bg-ink text-ui-subhead font-semibold text-canvas">
        C
      </span>
      <span className="truncate text-ui-headline text-ink">Class Management</span>
    </button>
  );

  const sidebarFooter = isAuthenticated && user ? (
    <Menu
      align="start"
      label="Tài khoản"
      trigger={(props) => (
        <button
          type="button"
          className="flex w-full items-center gap-2.5 rounded-ui-control px-2 py-1.5 text-left transition-colors hover:bg-ink/[0.05]"
          {...props}
        >
          <Avatar src={user.avatarUrl ?? ""} name={user.displayName ?? user.username} size="sm" />
          <div className="lg-sidebar__label min-w-0 flex-1">
            <p className="truncate text-ui-headline text-ink">{user.displayName}</p>
            <p className="truncate text-ui-subhead text-ink-2">@{user.username}</p>
          </div>
          <Icons.ChevronUpDown size={16} className="lg-sidebar__label shrink-0 text-ink-2" />
        </button>
      )}
      items={[
        {
          label: "Hồ sơ cá nhân",
          icon: <Icons.User size={18} />,
          onSelect: () => navigate("/profile"),
        },
        {
          label: "Đổi mật khẩu",
          icon: <Icons.Key size={18} />,
          onSelect: () => navigate("/change-password"),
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
      size="ui"
      className="w-full"
      onClick={() => navigate("/login")}
    >
      <Icons.LogIn size={16} />
      <span className="lg-sidebar__label">Đăng nhập</span>
    </Button>
  );

  return (
    <LinkAdapterProvider component={({ href, ...p }) => <Link to={href} {...p} />}>
      <AppShell
        brand={brand}
        nav={navSections}
        currentHref={currentHref}
        footer={sidebarFooter}
      >
        <Toolbar
          title={pageTitle}
          subtitle={isClassPage && currentClass?.code ? `Mã lớp: ${currentClass.code}` : undefined}
          actions={
            <>
              <ToolbarGroup label="Tiện ích">
                <Tooltip content={theme === "light" ? "Giao diện tối" : "Giao diện sáng"}>
                  <ToolbarButton
                    onClick={toggleTheme}
                    aria-label={theme === "light" ? "Chuyển sang giao diện tối" : "Chuyển sang giao diện sáng"}
                  >
                    {theme === "light" ? <Icons.Moon size={18} /> : <Icons.Sun size={18} />}
                  </ToolbarButton>
                </Tooltip>
                {isAuthenticated && (
                  <Tooltip content="Tham gia lớp">
                    <ToolbarButton
                      onClick={() => setIsJoinModalOpen(true)}
                      aria-label="Tham gia lớp"
                    >
                      <Icons.LogIn size={18} />
                    </ToolbarButton>
                  </Tooltip>
                )}
              </ToolbarGroup>
              {isAuthenticated && (
                <Button
                  variant="accent"
                  size="ui"
                  onClick={() => setIsCreateModalOpen(true)}
                >
                  <Icons.Plus size={16} />
                  <span className="max-sm:hidden">Tạo lớp</span>
                </Button>
              )}
            </>
          }
        />

        <AppContent>{children}</AppContent>

        <CreateClassModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
        />
        <JoinClassModal
          isOpen={isJoinModalOpen}
          onClose={() => setIsJoinModalOpen(false)}
          onSuccess={() => window.dispatchEvent(new Event("refreshHomeClasses"))}
        />
      </AppShell>
    </LinkAdapterProvider>
  );
};
