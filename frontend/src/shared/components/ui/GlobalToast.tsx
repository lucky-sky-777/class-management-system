import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from "lucide-react";
import { ToastType } from "@shared/domain/enums";
import { useToastStore } from "@app/store/useToastStore";

export const GlobalToast = () => {
  const { isOpen, message, type, hideToast } = useToastStore();

  if (!isOpen) return null;

  const toneClass =
    type === ToastType.SUCCESS
      ? "text-[var(--green-text)]"
      : type === ToastType.ERROR
        ? "text-[var(--red-text)]"
        : type === ToastType.WARNING
          ? "text-[var(--amber-text)]"
          : "text-[var(--ink-2)]";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[80] w-[calc(100%-2rem)] max-w-md flex items-center gap-2.5 pl-3.5 pr-2 py-2.5 bg-[var(--bg-surface)] rounded-full border border-[var(--rule-md)] shadow-[var(--shadow-md)] animate-ui-toast"
    >
      <span className={`shrink-0 ${toneClass}`} aria-hidden="true">
        {type === ToastType.SUCCESS && <CheckCircle2 size={16} strokeWidth={2} />}
        {type === ToastType.ERROR && <AlertCircle size={16} strokeWidth={2} />}
        {type === ToastType.WARNING && <AlertTriangle size={16} strokeWidth={2} />}
        {type === ToastType.INFO && <Info size={16} strokeWidth={2} />}
      </span>

      <span className="text-[13px] font-medium text-[var(--ink-1)] flex-1 min-w-0 truncate">
        {message}
      </span>

      <button
        type="button"
        onClick={hideToast}
        aria-label="Đóng thông báo"
        className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors shrink-0"
      >
        <X size={14} strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  );
};
