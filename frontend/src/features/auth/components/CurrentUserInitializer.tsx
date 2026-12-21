import { type ReactNode } from "react";
import { Icons } from "@shared/components/icons";
import { useFetchCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";

interface CurrentUserInitializerProps {
  children: ReactNode;
}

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
        className="lg-root fixed inset-0 z-overlay flex flex-col items-center justify-center bg-canvas px-6"
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="grid size-11 place-items-center rounded-ui-control bg-accent-fill text-accent-ink">
            <Icons.AcademicCap size={24} />
          </div>
          <p className="text-ui-headline text-ink">Class Management</p>
          <div className="flex items-center gap-2 text-ui-caption text-ink-2">
            <Icons.Refresh size={14} className="animate-spin text-accent-strong" />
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
