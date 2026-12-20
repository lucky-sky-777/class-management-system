import { Glass, Icons } from "@/components/lg";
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
      className="pointer-events-none fixed inset-x-0 bottom-24 z-toast grid grid-cols-1 justify-items-center px-4 md:bottom-6"
    >
      <Glass
        variant="thick"
        shape="pill"
        className="pointer-events-auto flex max-w-md items-center gap-3 py-2.5 pl-4 pr-2"
      >
        {icon}
        <span className="min-w-0 flex-1 text-ui-callout text-ink break-words">
          {message}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            hideToast();
          }}
          aria-label="Đóng thông báo"
          className="lg-toolbar__btn lg-hit shrink-0"
        >
          <Icons.X size={16} />
        </button>
      </Glass>
    </div>
  );
};
