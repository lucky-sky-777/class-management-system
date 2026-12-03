import React, { useState, useRef, useEffect } from "react";
import {
  Menu,
  Plus,
  User,
  Hash,
  LogIn,
  LogOut,
  Sun,
  Moon,
  Key,
  ChevronRight,
} from "lucide-react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useHome } from "@features/home/hooks/useHome";
import { useAuth } from "@features/auth";
import { useUIStore } from "@app/store";
import { CreateClassModal } from "@features/home/pages/CreateClass";
import { JoinClassModal } from "@features/home/pages/JoinClass";
import { Avatar } from "@shared/components/ui/Avatar";

export const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { classId } = useParams<{ classId: string }>();
  const [classCode, setClassCode] = useState("");
  const { user, isAuthenticated, logout } = useAuth();

  const toggleSidebar = useUIStore((state) => state.toggleSidebar);
  const theme = useUIStore((state) => state.theme);
  const toggleTheme = useUIStore((state) => state.toggleTheme);
  const isSidebarOpen = useUIStore((state) => state.isSidebarOpen);

  const { classes } = useHome();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [initialJoinCode, setInitialJoinCode] = useState("");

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

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowUserMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showUserMenu]);

  const currentClass = classes.find((item) => String(item.id) === classId);
  const isClassPage = location.pathname.includes("/class/") && classId;

  const handleLogout = async () => {
    setShowUserMenu(false);
    await logout();
    navigate("/login");
  };

  const handleQuickJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = classCode.trim().toUpperCase();
    if (!trimmed) return;
    setInitialJoinCode(trimmed);
    setIsJoinModalOpen(true);
    setClassCode("");
  };

  return (
    <header className="flex items-center justify-between h-14 px-3 sm:px-4 bg-[var(--bg-surface)] border-b border-[var(--rule)] shrink-0 relative z-[300]">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={isSidebarOpen ? "Thu gọn thanh điều hướng" : "Mở thanh điều hướng"}
          aria-expanded={isSidebarOpen}
          className="p-2 text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] rounded-[var(--r-md)] transition-colors active:scale-95 min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0"
        >
          <Menu size={20} />
        </button>

        <nav aria-label="Điều hướng chính" className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (location.pathname === "/") {
                window.dispatchEvent(new Event("refreshHomeClasses"));
              } else {
                navigate("/");
              }
            }}
            className="flex items-center gap-2.5 shrink-0 rounded-[var(--r-md)] py-1 px-1.5 hover:bg-[var(--bg-surface-2)] transition-colors text-left"
          >
            <div className="w-7 h-7 bg-[var(--primary)] rounded-[var(--r-md)] flex items-center justify-center text-white font-semibold text-sm shrink-0">
              E
            </div>
            <span className="text-sm sm:text-base font-semibold text-[var(--ink-1)] hidden sm:inline tracking-tight">
              EduAdmin
            </span>
          </button>

          {isClassPage && (
            <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
              <ChevronRight size={16} className="text-[var(--ink-4)] shrink-0" aria-hidden="true" />
              <span
                className="text-sm font-semibold text-[var(--ink-1)] tracking-tight truncate max-w-[110px] xs:max-w-[160px] sm:max-w-[240px] md:max-w-[320px]"
                title={currentClass ? currentClass.name : "Đang tải…"}
              >
                {currentClass ? currentClass.name : "Đang tải…"}
              </span>
            </div>
          )}
        </nav>
      </div>

      {isAuthenticated && (
        <div className="hidden md:block flex-1 max-w-xs lg:max-w-sm mx-4">
          <form onSubmit={handleQuickJoin} className="relative group">
            <label htmlFor="header-class-code" className="sr-only">
              Tham gia nhanh bằng mã lớp
            </label>
            <div className="input-field h-9 bg-[var(--bg-surface-2)] border-[var(--rule)] focus-within:bg-[var(--bg-surface)]">
              <Hash
                size={14}
                className="text-[var(--ink-3)] group-focus-within:text-[var(--primary)] shrink-0 transition-colors"
                aria-hidden="true"
              />
              <input
                id="header-class-code"
                type="text"
                placeholder="Nhập mã lớp để tham gia…"
                value={classCode}
                onChange={(e) => setClassCode(e.target.value)}
                spellCheck={false}
                autoComplete="off"
                className="text-xs py-1.5"
              />
            </div>
          </form>
        </div>
      )}

      <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === "light"
              ? "Chuyển sang giao diện tối"
              : "Chuyển sang giao diện sáng"
          }
          title={
            theme === "light"
              ? "Chuyển sang giao diện tối"
              : "Chuyển sang giao diện sáng"
          }
          className="p-2 text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] rounded-[var(--r-md)] transition-colors active:scale-95 min-w-[36px] min-h-[36px] flex items-center justify-center"
        >
          {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {isAuthenticated && (
          <>
            <button
              type="button"
              onClick={() => {
                setInitialJoinCode("");
                setIsJoinModalOpen(true);
              }}
              aria-label="Tham gia lớp"
              title="Tham gia lớp"
              className="btn btn-secondary btn-sm min-h-[36px] px-2.5 sm:px-3"
            >
              <LogIn size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Tham gia</span>
            </button>

            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              aria-label="Tạo lớp mới"
              title="Tạo lớp mới"
              className="btn btn-primary btn-sm min-h-[36px] px-2.5 sm:px-3"
            >
              <Plus size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Tạo lớp</span>
            </button>
          </>
        )}

        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            onClick={
              isAuthenticated
                ? () => setShowUserMenu((prev) => !prev)
                : () => navigate("/login")
            }
            aria-label={isAuthenticated ? "Mở menu tài khoản" : "Đăng nhập"}
            aria-expanded={isAuthenticated ? showUserMenu : undefined}
            aria-haspopup={isAuthenticated ? "menu" : undefined}
            className="ml-0.5 rounded-full flex items-center justify-center overflow-hidden border border-[var(--rule-md)] hover:ring-2 hover:ring-[var(--primary-border)] transition-shadow active:scale-95 min-w-[36px] min-h-[36px]"
          >
            {isAuthenticated && user ? (
              <Avatar
                src={user.avatarUrl ?? ""}
                name={user.displayName ?? user.username}
                size="sm"
              />
            ) : (
              <span className="w-8 h-8 bg-[var(--bg-surface-2)] flex items-center justify-center text-[var(--ink-2)]">
                <User size={16} />
              </span>
            )}
          </button>

          {showUserMenu && isAuthenticated && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 origin-top-right bg-[var(--bg-surface)] border border-[var(--rule-md)] rounded-[var(--r-xl)] shadow-[var(--shadow-lg)] py-1.5 z-[400] animate-scale-in"
            >
              <div className="px-4 py-2.5 border-b border-[var(--rule)]">
                <p className="text-sm font-semibold text-[var(--ink-1)] truncate">
                  {user?.displayName}
                </p>
                <p className="text-xs text-[var(--ink-3)] truncate">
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
                className="w-full text-left px-4 py-2.5 text-sm text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] flex items-center gap-2.5 transition-colors font-medium"
              >
                <User size={16} aria-hidden="true" />
                Hồ sơ cá nhân
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setShowUserMenu(false);
                  navigate("/change-password");
                }}
                className="w-full text-left px-4 py-2.5 text-sm text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] flex items-center gap-2.5 transition-colors font-medium"
              >
                <Key size={16} aria-hidden="true" />
                Đổi mật khẩu
              </button>

              <div className="my-1 border-t border-[var(--rule)]" />

              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="w-full text-left px-4 py-2.5 text-sm text-[var(--red-text)] hover:bg-[var(--red-fill)] flex items-center gap-2.5 transition-colors font-medium"
              >
                <LogOut size={16} aria-hidden="true" />
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>

      <CreateClassModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
      <JoinClassModal
        isOpen={isJoinModalOpen}
        initialCode={initialJoinCode}
        onClose={() => {
          setIsJoinModalOpen(false);
          setInitialJoinCode("");
        }}
        onSuccess={() => {
          window.dispatchEvent(new Event("refreshHomeClasses"));
        }}
      />
    </header>
  );
};
