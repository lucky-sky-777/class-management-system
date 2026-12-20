import { Icons } from "@shared/components/icons";
import { ToastType } from "@shared/domain/enums";
import { useToastStore } from "@app/store/useToastStore";
import { cn } from "@/lib/cn";

export const GlobalToast = () => {
  const { isOpen, message, type, hideToast } = useToastStore();

  if (!isOpen) return null;

  const icon =
    type === ToastType.SUCCESS ? (
      <Icons.Success size={18} className="shrink-0 text-success-text" />
    ) : type === ToastType.ERROR ? (
      <Icons.Error size={18} className="shrink-0 text-danger-text" />
    ) : type === ToastType.WARNING ? (
      <Icons.Warning size={18} className="shrink-0 text-warning-text" />
    ) : (
      <Icons.Info size={18} className="shrink-0 text-accent-text" />
    );

  const accentBorder =
    type === ToastType.SUCCESS
      ? "border-success/30"
      : type === ToastType.ERROR
        ? "border-danger/30"
        : type === ToastType.WARNING
          ? "border-warning/30"
          : "border-border";

  return (
    <div
      role="status"
      aria-live={type === ToastType.ERROR ? "assertive" : "polite"}
      className="pointer-events-none fixed inset-x-0 bottom-20 z-[80] flex justify-center px-4 md:bottom-6"
    >
      <div
        className={cn(
          "pointer-events-auto flex max-w-md items-center gap-3 rounded-xl border bg-surface py-2.5 pr-2 pl-3.5 text-ink shadow-md",
          accentBorder,
        )}
      >
        {icon}
        <span className="min-w-0 flex-1 break-words text-sm font-medium text-ink">
          {message}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            hideToast();
          }}
          aria-label="Đóng thông báo"
          className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-3 transition-colors hover:bg-surface-subtle hover:text-ink"
        >
          <Icons.X size={16} />
        </button>
      </div>
    </div>
  );
};
