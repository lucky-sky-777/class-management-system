import { type ReactNode } from "react";
import { Icons } from "@/components/lg";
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
        data-density="product"
        className="lg-root fixed inset-0 z-modal flex flex-col items-center justify-center bg-canvas-subtle px-6"
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <Icons.AcademicCap size={28} className="text-ink" />
          <p className="text-ui-headline text-ink">Class Management</p>
          <div className="flex items-center gap-2 text-ui-caption text-ink-2">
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
