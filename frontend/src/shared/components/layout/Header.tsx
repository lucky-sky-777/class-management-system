import { useState, useRef, useEffect } from "react";
import {
  Menu,
  Plus,
  LogIn,
  LogOut,
  KeyRound,
  ChevronRight,
  User as UserIcon,
} from "lucide-react";
import { useNavigate, useParams, useLocation, Link } from "react-router-dom";
import { useHome } from "@features/home/hooks/useHome";
import { useAuth } from "@features/auth";
import { useUIStore } from "@app/store";
import { CreateClassModal } from "@features/home/components/CreateClassModal";
import { JoinClassModal } from "@features/home/components/JoinClassModal";
import { Avatar } from "@shared/components/ui/Avatar";
import { BrandMark } from "@shared/components/ui/BrandMark";

const ROUTE_TITLES: Record<string, string> = {
  "/": "Khám phá",
  "/groups": "Nhóm học",
  "/friends": "Bạn bè",
  "/favorites": "Yêu thích",
  "/profile": "Hồ sơ",
  "/change-password": "Đổi mật khẩu",
};

export const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { classId } = useParams<{ classId: string }>();
  const { user, isAuthenticated, logout } = useAuth();
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);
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
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowUserMenu(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [showUserMenu]);

  const currentClass = classes.find((item) => String(item.id) === classId);
  const isClassPage = location.pathname.includes("/class/") && Boolean(classId);

  const pageTitle = location.pathname.startsWith("/profile/")
    ? "Hồ sơ thành viên"
    : ROUTE_TITLES[location.pathname] ?? "StudySpace";

  const handleLogout = async () => {
    setShowUserMenu(false);
    await logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-nav h-[var(--topbar-h)] px-3 sm:px-5 lg-glass-bar border-b border-[var(--rule)] flex items-center justify-between gap-3 shrink-0">
      {/* Leading: sidebar toggle + breadcrumb/title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Mở hoặc thu gọn thanh bên"
          className="w-9 h-9 rounded-[10px] flex items-center justify-center text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors shrink-0"
        >
          <Menu size={19} strokeWidth={1.75} />
        </button>

        <Link
          to="/"
          className="lg:hidden inline-flex items-center gap-2 shrink-0"
          aria-label="StudySpace"
        >
          <BrandMark size={24} />
        </Link>

        {isClassPage ? (
          <nav
            aria-label="Đường dẫn"
            className="flex items-center gap-1.5 min-w-0 text-[13.5px]"
          >
            <Link
              to="/groups"
              className="hidden sm:inline text-[var(--ink-3)] hover:text-[var(--ink-1)] transition-colors shrink-0"
            >
              Nhóm học
            </Link>
            <ChevronRight
              size={14}
              className="hidden sm:inline text-[var(--ink-4)] shrink-0"
              aria-hidden="true"
            />
            <span className="font-semibold text-[var(--ink-1)] truncate">
              {currentClass ? currentClass.name : "Đang tải…"}
            </span>
          </nav>
        ) : (
          <span className="text-[14px] font-semibold text-[var(--ink-1)] tracking-[-0.01em] truncate">
            {pageTitle}
          </span>
        )}
      </div>

      {/* Trailing: restrained actions + account menu */}
      <div className="flex items-center gap-2 shrink-0">
        {isAuthenticated ? (
          <>
            <button
              type="button"
              onClick={() => setIsJoinModalOpen(true)}
              aria-label="Tham gia nhóm bằng mã"
              className="btn-ui btn-ui-secondary btn-ui-sm px-2.5 sm:px-3"
            >
              <LogIn size={15} strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden sm:inline">Tham gia</span>
            </button>

            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              aria-label="Tạo nhóm mới"
              className="btn-ui btn-ui-primary btn-ui-sm px-2.5 sm:px-3"
            >
              <Plus size={15} strokeWidth={2} aria-hidden="true" />
              <span className="hidden sm:inline">Tạo nhóm</span>
            </button>
          </>
        ) : null}

        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            onClick={() =>
              isAuthenticated
                ? setShowUserMenu((prev) => !prev)
                : navigate("/login")
            }
            aria-label={isAuthenticated ? "Mở menu tài khoản" : "Đăng nhập"}
            aria-expanded={isAuthenticated ? showUserMenu : undefined}
            aria-haspopup={isAuthenticated ? "menu" : undefined}
            className="ml-0.5 rounded-full transition-transform active:scale-95 focus-visible:outline-2"
          >
            {isAuthenticated && user ? (
              <Avatar
                src={user.avatarUrl ?? ""}
                name={user.displayName ?? user.username}
                size="sm"
              />
            ) : (
              <span className="w-8 h-8 rounded-full bg-[var(--bg-surface-2)] border border-[var(--rule)] flex items-center justify-center text-[var(--ink-2)]">
                <UserIcon size={16} />
              </span>
            )}
          </button>

          {showUserMenu && isAuthenticated ? (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 lg-glass-thick border border-[var(--rule-md)] rounded-[14px] shadow-[var(--shadow-lg)] p-1.5 z-popover animate-popover-in"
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
                className="w-full text-left px-3 py-2 rounded-[9px] text-[13px] text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] flex items-center gap-2.5 transition-colors"
              >
                <UserIcon size={15} className="text-[var(--ink-3)]" aria-hidden="true" />
                Hồ sơ cá nhân
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setShowUserMenu(false);
                  navigate("/change-password");
                }}
                className="w-full text-left px-3 py-2 rounded-[9px] text-[13px] text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] flex items-center gap-2.5 transition-colors"
              >
                <KeyRound size={15} className="text-[var(--ink-3)]" aria-hidden="true" />
                Đổi mật khẩu
              </button>

              <div className="my-1 border-t border-[var(--rule)]" />

              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 rounded-[9px] text-[13px] text-[var(--red-text)] hover:bg-[var(--red-fill)] flex items-center gap-2.5 transition-colors"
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
        onSuccess={() => {}}
      />
    </header>
  );
};
