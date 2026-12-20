import { type ReactNode } from "react";
import { GraduationCap, Loader2 } from "lucide-react";
import { useFetchCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";

interface CurrentUserInitializerProps {
  children: ReactNode;
}

/**
 * Component để khởi tạo thông tin user hiện tại
 * Lấy dữ liệu từ API /auth/user và lưu vào global store
 */
export const CurrentUserInitializer = ({
  children,
}: CurrentUserInitializerProps) => {
  const { isLoading, error } = useFetchCurrentUser();

  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[var(--bg-paper)] px-6"
      >
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-[var(--r-lg)] bg-[var(--primary-solid)] text-white shadow-[var(--shadow-sm)]">
            <GraduationCap className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="flex flex-col items-center gap-1.5 text-center">
            <p className="text-sm font-semibold tracking-tight text-[var(--ink-1)]">
              Class Management
            </p>
            <div className="flex items-center gap-2 text-xs text-[var(--ink-3)]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--primary)]" aria-hidden="true" />
              <span>Đang khởi tạo hệ thống…</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    console.warn("Failed to fetch user:", error);
  }

  return <>{children}</>;
};
