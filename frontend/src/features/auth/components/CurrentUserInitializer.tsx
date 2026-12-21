import { type ReactNode } from "react";
import { useFetchCurrentUser } from "@features/auth/hooks/useFetchCurrentUser";
import { BrandMark } from "@shared/components/ui/BrandMark";

interface CurrentUserInitializerProps {
  children: ReactNode;
}

export const CurrentUserInitializer = ({
  children,
}: CurrentUserInitializerProps) => {
  const { isLoading } = useFetchCurrentUser();

  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed inset-0 z-tooltip flex flex-col items-center justify-center bg-[var(--bg-paper)] gap-4"
      >
        <BrandMark size={40} />
        <div className="w-5 h-5 rounded-full border-2 border-[var(--rule-md)] border-t-[var(--accent)] animate-spin" />
        <p className="text-[13px] font-medium text-[var(--ink-2)]">
          Đang khởi tạo StudySpace…
        </p>
      </div>
    );
  }

  return <>{children}</>;
};
