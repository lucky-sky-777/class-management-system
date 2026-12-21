import { Icons } from "@/components/lg";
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
      className="pointer-events-none fixed inset-x-0 bottom-20 z-toast flex justify-center px-4 md:bottom-5"
    >
      <div className="pointer-events-auto flex max-w-md items-center gap-3 rounded-ui-card border border-hairline-strong bg-surface py-2.5 pr-2 pl-3.5 shadow-elev-2">
        {icon}
        <span className="min-w-0 flex-1 break-words text-ui-callout text-ink">
          {message}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            hideToast();
          }}
          aria-label="Đóng thông báo"
          className="ws-icon-btn lg-hit shrink-0"
        >
          <Icons.X size={15} />
        </button>
      </div>
    </div>
  );
};
