import { type ReactNode } from "react";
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
        className="lg-root fixed inset-0 z-modal flex flex-col items-center justify-center bg-canvas-subtle text-ink"
        data-density="product"
      >
        <div className="flex flex-col items-center gap-3">
          <div className="grid size-10 place-items-center rounded-ui-control bg-ink text-ui-title-3 text-canvas">
            C
          </div>
          <div className="size-6 animate-spin rounded-pill border-2 border-hairline-strong border-t-accent-strong" />
          <p className="text-ui-callout text-ink-2">Đang khởi tạo hệ thống...</p>
        </div>
      </div>
    );
  }

  if (error) {
    console.warn("Failed to fetch user:", error);
  }

  return <>{children}</>;
};
