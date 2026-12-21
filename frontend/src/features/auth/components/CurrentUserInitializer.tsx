import type { ReactNode } from "react";
import { useFetchCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";
import { useAuthStore } from "@features/auth/hooks/useAuthStore";

interface CurrentUserInitializerProps {
  children: ReactNode;
}

export const CurrentUserInitializer = ({
  children,
}: CurrentUserInitializerProps) => {
  const { isLoading } = useFetchCurrentUser();
  const hasHydratedUser = useAuthStore((s) => Boolean(s.user));

  // Only block paint on first load when there is a stored token and no cached user yet.
  if (isLoading && !hasHydratedUser) {
    return (
      <div className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[var(--bg-paper)]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-[12px] bg-[var(--ink-1)] text-[var(--canvas)] flex items-center justify-center font-semibold text-sm tracking-tight">
            CM
          </div>
          <span
            className="w-5 h-5 rounded-full border-2 border-[var(--rule-md)] border-t-[var(--ink-1)] animate-spin"
            aria-hidden="true"
          />
          <p className="text-[13px] text-[var(--ink-3)] font-medium">
            Đang khởi tạo…
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
