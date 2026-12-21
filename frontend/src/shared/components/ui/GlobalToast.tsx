import { X, CheckCircle2, XCircle, AlertTriangle, Info } from "lucide-react";
import { ToastType } from "@shared/domain/enums";
import { useToastStore } from "@app/store/useToastStore";

export const GlobalToast = () => {
  const { isOpen, message, type, hideToast } = useToastStore();

  if (!isOpen) return null;

  const iconColor =
    type === ToastType.SUCCESS
      ? "text-[var(--green-text)]"
      : type === ToastType.ERROR
        ? "text-[var(--red-text)]"
        : type === ToastType.WARNING
          ? "text-[var(--amber-text)]"
          : "text-[var(--accent-text)]";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:right-auto md:max-w-md z-toast flex items-center gap-3 px-4 py-3 lg-glass-thick rounded-[14px] shadow-[var(--shadow-lg)] border border-[var(--rule-md)] animate-toast-in"
    >
      <span className={`shrink-0 ${iconColor}`} aria-hidden="true">
        {type === ToastType.SUCCESS && <CheckCircle2 size={18} strokeWidth={1.75} />}
        {type === ToastType.ERROR && <XCircle size={18} strokeWidth={1.75} />}
        {type === ToastType.WARNING && <AlertTriangle size={18} strokeWidth={1.75} />}
        {type === ToastType.INFO && <Info size={18} strokeWidth={1.75} />}
      </span>

      <span className="text-[13px] font-medium text-[var(--ink-1)] flex-1 leading-snug">
        {message}
      </span>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          hideToast();
        }}
        aria-label="Đóng thông báo"
        className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
      >
        <X size={15} strokeWidth={1.75} />
      </button>
    </div>
  );
};
