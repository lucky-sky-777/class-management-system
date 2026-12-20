import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  AppContent,
  AppShell,
  Avatar,
  Button,
  Icons,
  LinkAdapterProvider,
  Menu,
  SmartLink,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  Tooltip,
  type AppNavSection,
  type LinkAdapter,
} from "@/components/lg";
import { useAuth } from "@features/auth";
import { useHome } from "@features/home/hooks/useHome";
import { CreateClassModal } from "@features/home/components/CreateClassModal";
import { JoinClassModal } from "@features/home/components/JoinClassModal";
import { useToastStore, useUIStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";

const RouterLink: LinkAdapter = ({ href, ...props }) => <Link to={href} {...props} />;

interface MainLayoutProps {
  children: React.ReactNode;
}

function resolvePageTitle(pathname: string, className?: string): string {
  if (pathname === "/") return "Học liệu mở";
  if (pathname.startsWith("/groups")) return "Nhóm học";
  if (pathname.startsWith("/friends")) return "Bạn bè";
  if (pathname.startsWith("/favorites")) return "Yêu thích";
  if (pathname.startsWith("/profile")) return "Hồ sơ";
  if (pathname.startsWith("/change-password")) return "Đổi mật khẩu";
  if (pathname.startsWith("/class/")) return className || "Lớp học";
  return "Class Management";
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

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);

  useEffect(() => {
    const handleRefresh = () => refresh();
    window.addEventListener("refreshHomeClasses", handleRefresh);
    return () => window.removeEventListener("refreshHomeClasses", handleRefresh);
  }, [refresh]);

  const myClasses = useMemo(() => classes || [], [classes]);
  const currentClass = myClasses.find((item) => String(item.id) === classId);
  const isGroupsPage = location.pathname.startsWith("/groups");
  const isClassPage = location.pathname.startsWith("/class/") && Boolean(classId);

  const pageTitle = resolvePageTitle(location.pathname, currentClass?.name);
  const pageSubtitle = isClassPage
    ? location.pathname.endsWith("/members")
      ? "Thành viên lớp học"
      : location.pathname.endsWith("/fund")
        ? "Quỹ lớp"
        : location.pathname.endsWith("/activity")
          ? "Hoạt động"
          : location.pathname.endsWith("/absent")
            ? "Nghỉ phép"
            : location.pathname.endsWith("/emulation")
              ? "Thi đua"
              : location.pathname.endsWith("/diagram")
                ? "Sơ đồ lớp"
                : "Tài liệu lớp học"
    : undefined;

  const navSections = useMemo<AppNavSection[]>(() => {
    const joinedCount = myClasses.filter((c) => c.status === "JOINED").length;
    const primary: AppNavSection = {
      items: [
        {
          label: "Trang chủ",
          href: "/",
          icon: Icons.Home,
          tab: true,
          active: location.pathname === "/",
        },
        {
          label: "Nhóm học",
          href: "/groups",
          icon: Icons.BookOpen,
          badge: joinedCount > 0 ? joinedCount : undefined,
          tab: true,
          active: location.pathname.startsWith("/groups"),
        },
        {
          label: "Bạn bè",
          href: "/friends",
          icon: Icons.UserPlus,
          tab: true,
          active: location.pathname.startsWith("/friends"),
        },
        {
          label: "Yêu thích",
          href: "/favorites",
          icon: Icons.Heart,
          tab: true,
          active: location.pathname.startsWith("/favorites"),
        },
        {
          label: "Hồ sơ",
          href: "/profile",
          icon: Icons.User,
          tab: true,
          active: location.pathname.startsWith("/profile"),
        },
      ],
    };

    if (myClasses.length === 0) return [primary];

    const classesSection: AppNavSection = {
      title: "Lớp đã tham gia",
      items: myClasses.slice(0, 12).map((item) => {
        const isPending = item.status !== "JOINED";
        return {
          label: item.name,
          href: `/class/${item.id}/document`,
          icon: isPending ? Icons.Lock : Icons.Users,
          active: classId === String(item.id),
          onClick: isPending
            ? () =>
                showToast(
                  "Yêu cầu tham gia của bạn đang chờ chủ nhóm duyệt.",
                  ToastType.WARNING,
                )
            : undefined,
        };
      }),
    };

    return [primary, classesSection];
  }, [myClasses, location.pathname, classId, showToast]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const brand = (
    <Link
      to="/"
      onClick={() => {
        if (location.pathname === "/") {
          window.dispatchEvent(new Event("refreshHomeClasses"));
        }
      }}
      className="flex items-center gap-2.5 text-ink"
    >
      <Icons.AcademicCap size={20} className="shrink-0 text-ink" />
      <span translate="no" className="truncate text-ui-headline">
        Class Management
      </span>
    </Link>
  );

  const sidebarFooter =
    isAuthenticated && user ? (
      <Menu
        align="start"
        label="Menu tài khoản"
        trigger={(props) => (
          <button
            type="button"
            {...props}
            className="lg-sidebar__item w-full text-left"
            aria-label="Menu tài khoản"
          >
            <Avatar
              src={user.avatarUrl ?? undefined}
              name={user.displayName || user.username || "U"}
              size={24}
            />
            <span className="lg-sidebar__label min-w-0 flex-1">
              <span className="block truncate text-ui-callout text-ink">
                {user.displayName}
              </span>
              <span className="block truncate text-ui-caption text-ink-2">
                @{user.username}
              </span>
            </span>
            <Icons.More size={16} className="lg-sidebar__label shrink-0 text-ink-3" />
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
        <Icons.User size={16} />
        <span className="lg-sidebar__label">Đăng nhập</span>
      </Button>
    );

  const toolbarActions = (
    <>
      <ToolbarGroup label="Tiện ích nhanh">
        <Tooltip
          content={theme === "light" ? "Giao diện tối" : "Giao diện sáng"}
          side="bottom"
        >
          <ToolbarButton
            onClick={toggleTheme}
            aria-label={
              theme === "light"
                ? "Chuyển sang giao diện tối"
                : "Chuyển sang giao diện sáng"
            }
          >
            {theme === "light" ? <Icons.Moon size={18} /> : <Icons.Sun size={18} />}
          </ToolbarButton>
        </Tooltip>

        {isAuthenticated && (
          <Tooltip content="Tham gia lớp" side="bottom">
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
          variant={isGroupsPage ? "accent" : "secondary"}
          size="ui"
          onClick={() => setIsCreateModalOpen(true)}
          aria-label="Tạo lớp mới"
        >
          <Icons.Plus size={16} />
          <span className="hidden sm:inline">Tạo lớp</span>
        </Button>
      )}
    </>
  );

  return (
    <LinkAdapterProvider component={RouterLink}>
      <SmartLink
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-tooltip focus:rounded-pill focus:bg-ink focus:px-4 focus:py-2 focus:text-ui-callout focus:text-canvas"
      >
        Chuyển đến nội dung chính
      </SmartLink>

      <AppShell
        brand={brand}
        nav={navSections}
        currentHref={location.pathname}
        footer={sidebarFooter}
      >
        <Toolbar
          title={pageTitle}
          subtitle={pageSubtitle}
          actions={toolbarActions}
        />

        <AppContent>{children}</AppContent>
      </AppShell>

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
