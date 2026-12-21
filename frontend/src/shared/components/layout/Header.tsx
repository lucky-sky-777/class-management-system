import { useState, useRef, useEffect } from "react";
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
} from "lucide-react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import { useHome } from "@features/home/hooks/useHome";
import { useAuth } from "@features/auth";
import { useUIStore } from "@app/store";
import { CreateClassModal } from "@features/home/components/CreateClassModal";
import { JoinClassModal } from "@features/home/components/JoinClassModal";
import { Avatar } from "@shared/components/ui/Avatar";
import { Button } from "@shared/components/ui/Button";

export const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { classId } = useParams<{ classId: string }>();
  const { user, isAuthenticated, logout } = useAuth();
  const { toggleSidebar, theme, toggleTheme } = useUIStore();
  const { classes } = useHome();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showUserMenu) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setShowUserMenu(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowUserMenu(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [showUserMenu]);

  const currentClass = classes.find((item) => String(item.id) === classId);
  const isClassPage = Boolean(location.pathname.includes("/class/") && classId);

  const handleLogout = async () => {
    setShowUserMenu(false);
    await logout();
    navigate("/login");
  };

  return (
    <header className="h-[56px] shrink-0 px-3 sm:px-4 ui-glass-bar border-b border-[var(--rule)] flex items-center justify-between gap-3 relative z-40">
      {/* Left: Menu + Brand + Breadcrumb */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Đóng hoặc mở thanh điều hướng"
          className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors shrink-0"
        >
          <Menu size={19} strokeWidth={1.75} aria-hidden="true" />
        </button>

        <nav aria-label="Điều hướng chính" className="flex items-center gap-2 min-w-0">
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0 text-[var(--ink-1)] hover:opacity-80 transition-opacity"
          >
            <span
              className="w-7 h-7 rounded-[8px] bg-[var(--ink-1)] text-[var(--canvas)] flex items-center justify-center text-[11px] font-semibold tracking-tight shrink-0"
              aria-hidden="true"
            >
              CM
            </span>
            <span className="text-[14px] font-semibold tracking-[-0.015em] hidden sm:inline whitespace-nowrap">
              Class Management
            </span>
          </Link>

          {isClassPage ? (
            <div className="flex items-center gap-1.5 min-w-0">
              <ChevronRight
                size={15}
                className="text-[var(--ink-4)] shrink-0"
                aria-hidden="true"
              />
              <span
                className="text-[14px] font-medium text-[var(--ink-2)] truncate max-w-[140px] sm:max-w-[260px] lg:max-w-[380px]"
                title={currentClass?.name}
              >
                {currentClass ? currentClass.name : "Đang tải…"}
              </span>
            </div>
          ) : null}
        </nav>
      </div>

      {/* Right: Actions + Theme + User Menu */}
      <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0">
        {isAuthenticated ? (
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsJoinModalOpen(true)}
              className="px-2.5 sm:px-3"
              aria-label="Tham gia lớp"
            >
              <LogIn size={15} strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden md:inline">Tham gia</span>
            </Button>

            <Button
              variant="accent"
              size="sm"
              onClick={() => setIsCreateModalOpen(true)}
              className="px-2.5 sm:px-3"
              aria-label="Tạo lớp mới"
            >
              <Plus size={15} strokeWidth={2} aria-hidden="true" />
              <span className="hidden md:inline">Tạo lớp</span>
            </Button>
          </>
        ) : null}

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === "light"
              ? "Chuyển sang giao diện tối"
              : "Chuyển sang giao diện sáng"
          }
          title={theme === "light" ? "Giao diện tối" : "Giao diện sáng"}
          className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors shrink-0"
        >
          {theme === "light" ? (
            <Moon size={18} strokeWidth={1.65} aria-hidden="true" />
          ) : (
            <Sun size={18} strokeWidth={1.65} aria-hidden="true" />
          )}
        </button>

        <div className="relative" ref={userMenuRef}>
          {isAuthenticated && user ? (
            <button
              type="button"
              onClick={() => setShowUserMenu((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={showUserMenu}
              aria-label="Mở menu tài khoản"
              className="rounded-full flex items-center p-0.5 hover:bg-[var(--bg-surface-2)] transition-colors"
            >
              <Avatar
                src={user.avatarUrl}
                name={user.displayName ?? user.username}
                size="sm"
              />
            </button>
          ) : (
            <Link
              to="/login"
              aria-label="Đăng nhập"
              className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--bg-surface-2)] text-[var(--ink-2)] hover:text-[var(--ink-1)] transition-colors"
            >
              <User size={18} strokeWidth={1.65} aria-hidden="true" />
            </Link>
          )}

          {showUserMenu && isAuthenticated ? (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 bg-[var(--bg-surface)] border border-[var(--rule-md)] rounded-[14px] shadow-[var(--shadow-lg)] p-1.5 z-[70] animate-ui-popover"
            >
              <div className="px-3 py-2 border-b border-[var(--rule)] mb-1">
                <p className="text-[13px] font-semibold text-[var(--ink-1)] truncate">
                  {user?.displayName || user?.username}
                </p>
                <p className="text-[12px] text-[var(--ink-3)] truncate">
                  @{user?.username}
                </p>
              </div>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setShowUserMenu(false);
                  navigate("/profile");
                }}
                className="w-full text-left px-3 py-2 text-[13px] font-medium text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] rounded-[8px] flex items-center gap-2.5 transition-colors"
              >
                <User size={15} className="text-[var(--ink-3)]" aria-hidden="true" />
                Hồ sơ cá nhân
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setShowUserMenu(false);
                  navigate("/change-password");
                }}
                className="w-full text-left px-3 py-2 text-[13px] font-medium text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] rounded-[8px] flex items-center gap-2.5 transition-colors"
              >
                <KeyRound size={15} className="text-[var(--ink-3)]" aria-hidden="true" />
                Đổi mật khẩu
              </button>

              <div className="my-1 border-t border-[var(--rule)]" />

              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 text-[13px] font-medium text-[var(--red-text)] hover:bg-[var(--red-fill)] rounded-[8px] flex items-center gap-2.5 transition-colors"
              >
                <LogOut size={15} aria-hidden="true" />
                Đăng xuất
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <CreateClassModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
      <JoinClassModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
        onSuccess={() => {
          setIsJoinModalOpen(false);
        }}
      />
    </header>
  );
};
