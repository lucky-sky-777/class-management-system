import { useState } from "react";
import {
  Menu,
  Plus,
  User,
  LogIn,
  LogOut,
  Sun,
  Moon,
  KeyRound,
  ChevronRight,
  GraduationCap,
} from "lucide-react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import { useHome } from "@features/home/hooks/useHome";
import { useAuth } from "@features/auth";
import { useUIStore } from "@app/store";
import { CreateClassModal } from "@features/home/components/CreateClassModal";
import { JoinClassModal } from "@features/home/components/JoinClassModal";
import { Avatar, Button, DropdownMenu } from "@shared/components/ui";

export const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { classId } = useParams<{ classId: string }>();
  const { user, isAuthenticated, logout } = useAuth();

  const isSidebarOpen = useUIStore((state) => state.isSidebarOpen);
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);
  const theme = useUIStore((state) => state.theme);
  const toggleTheme = useUIStore((state) => state.toggleTheme);

  const { classes } = useHome();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);

  const currentClass = classes.find((item) => String(item.id) === classId);
  const isClassPage = location.pathname.includes("/class/") && Boolean(classId);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="flex items-center justify-between h-14 px-3 sm:px-4 bg-[var(--bg-surface)] border-b border-[var(--rule)] shrink-0 relative z-[300] gap-2">
      {/* Left: Menu trigger + Brand + Class Breadcrumb */}
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={isSidebarOpen ? "Thu gọn thanh điều hướng" : "Mở thanh điều hướng"}
          aria-expanded={isSidebarOpen}
          className="h-9 w-9 inline-flex items-center justify-center rounded-[var(--r-md)] text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.95] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
        >
          <Menu size={20} aria-hidden="true" />
        </button>

        <nav aria-label="Đường dẫn chính" className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <Link
            to="/"
            onClick={() => {
              if (location.pathname === "/") {
                window.dispatchEvent(new Event("refreshHomeClasses"));
              }
            }}
            className="flex items-center gap-2 shrink-0 rounded-[var(--r-md)] px-1 py-1 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            <span
              className="w-7 h-7 bg-[var(--primary-solid)] rounded-[var(--r-sm)] flex items-center justify-center text-white shrink-0 shadow-[var(--shadow-xs)]"
              aria-hidden="true"
            >
              <GraduationCap size={16} strokeWidth={2.25} />
            </span>
            <span
              translate="no"
              className="text-sm font-bold text-[var(--ink-1)] tracking-tight hidden sm:inline whitespace-nowrap"
            >
              Class Management
            </span>
          </Link>

          {isClassPage && (
            <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
              <ChevronRight size={16} className="text-[var(--ink-3)] shrink-0" aria-hidden="true" />
              <span
                title={currentClass?.name}
                className="text-sm font-semibold text-[var(--ink-1)] truncate max-w-[120px] xs:max-w-[180px] sm:max-w-[240px] md:max-w-[340px]"
              >
                {currentClass ? currentClass.name : "Đang tải…"}
              </span>
            </div>
          )}
        </nav>
      </div>

      {/* Right: Theme + Class actions + Account */}
      <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === "light" ? "Chuyển sang giao diện tối" : "Chuyển sang giao diện sáng"
          }
          title={
            theme === "light" ? "Chuyển sang giao diện tối" : "Chuyển sang giao diện sáng"
          }
          className="h-9 w-9 inline-flex items-center justify-center rounded-[var(--r-md)] text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.95] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
        >
          {theme === "light" ? (
            <Moon size={18} aria-hidden="true" />
          ) : (
            <Sun size={18} aria-hidden="true" />
          )}
        </button>

        {isAuthenticated && (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsJoinModalOpen(true)}
              aria-label="Tham gia lớp"
              leftIcon={<LogIn size={15} aria-hidden="true" />}
              className="px-2 sm:px-3"
            >
              <span className="hidden md:inline">Tham gia</span>
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsCreateModalOpen(true)}
              aria-label="Tạo lớp mới"
              leftIcon={<Plus size={15} aria-hidden="true" />}
              className="px-2 sm:px-3"
            >
              <span className="hidden md:inline">Tạo lớp</span>
            </Button>
          </>
        )}

        {isAuthenticated && user ? (
          <DropdownMenu
            align="right"
            menuClassName="w-56"
            trigger={({ onClick, "aria-expanded": expanded, "aria-haspopup": haspopup }) => (
              <button
                type="button"
                onClick={onClick}
                aria-expanded={expanded}
                aria-haspopup={haspopup}
                aria-label="Menu tài khoản"
                className="ml-0.5 rounded-full p-0.5 border border-[var(--rule-md)] hover:border-[var(--primary)] transition-[border-color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] shrink-0"
              >
                <Avatar
                  src={user.avatarUrl ?? ""}
                  name={user.displayName ?? user.username}
                  size="sm"
                />
              </button>
            )}
            header={
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--ink-1)] truncate">
                  {user.displayName}
                </p>
                <p className="text-xs text-[var(--ink-3)] truncate">@{user.username}</p>
              </div>
            }
            items={[
              {
                id: "profile",
                label: "Hồ sơ cá nhân",
                icon: <User size={16} />,
                onSelect: () => navigate("/profile"),
              },
              {
                id: "change-password",
                label: "Đổi mật khẩu",
                icon: <KeyRound size={16} />,
                onSelect: () => navigate("/change-password"),
              },
              {
                id: "logout",
                label: "Đăng xuất",
                icon: <LogOut size={16} />,
                variant: "danger",
                onSelect: handleLogout,
              },
            ]}
          />
        ) : (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate("/login")}
            leftIcon={<User size={15} aria-hidden="true" />}
          >
            <span className="hidden sm:inline">Đăng nhập</span>
          </Button>
        )}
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
    </header>
  );
};
