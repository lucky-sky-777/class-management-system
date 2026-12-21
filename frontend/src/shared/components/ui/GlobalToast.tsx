import { cn } from "@/lib/cn";
import * as Icons from "@/components/lg/icons";
import { ToastType } from "@shared/domain/enums";
import { useToastStore } from "@app/store/useToastStore";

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
      <Icons.Info size={18} className="shrink-0 text-accent-strong" />
    );

  return (
    <div
      role="status"
      aria-live={type === ToastType.ERROR ? "assertive" : "polite"}
      className="pointer-events-none fixed inset-x-4 bottom-20 z-toast flex justify-center md:inset-x-auto md:right-5 md:bottom-5 md:justify-end"
    >
      <div
        className={cn(
          "pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-lg border border-hairline-strong bg-surface py-3 pl-3.5 pr-2 shadow-elev-2",
        )}
      >
        {icon}
        <span className="min-w-0 flex-1 break-words text-sm text-ink">
          {message}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            hideToast();
          }}
          aria-label="Đóng thông báo"
          className="cm-hit grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-ink-3 hover:bg-surface-2 hover:text-ink"
        >
          <Icons.X size={15} />
        </button>
      </div>
    </div>
  );
};
