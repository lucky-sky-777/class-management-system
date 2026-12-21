import { type ReactNode } from "react";
import * as Icons from "@/components/lg/icons";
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
        className="fixed inset-0 z-modal flex flex-col items-center justify-center bg-canvas px-6"
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="grid size-10 place-items-center rounded-lg bg-accent-fill text-accent-ink">
            <Icons.AcademicCap size={22} />
          </span>
          <p className="text-sm font-semibold text-ink">Class Management</p>
          <div className="flex items-center gap-2 text-xs text-ink-2">
            <Icons.Refresh size={14} className="animate-spin" />
            <span>Đang khởi tạo hệ thống…</span>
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
