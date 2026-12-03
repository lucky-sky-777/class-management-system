import { AlertCircle, CheckCircle2, XCircle, Info, X } from "lucide-react";
import { ToastType } from "@shared/domain/enums";
import { useToastStore } from "@app/store/useToastStore";

export const GlobalToast = () => {
  const { isOpen, message, type, hideToast } = useToastStore();

  if (!isOpen) return null;

  const badgeStyle =
    type === ToastType.SUCCESS
      ? "bg-[var(--green-fill)] border-[var(--green-border)] text-[var(--green-text)]"
      : type === ToastType.ERROR
        ? "bg-[var(--red-fill)] border-[var(--red-border)] text-[var(--red-text)]"
        : type === ToastType.WARNING
          ? "bg-[var(--amber-fill)] border-[var(--amber-border)] text-[var(--amber-text)]"
          : "bg-[var(--sky-fill)] border-[var(--sky-border)] text-[var(--sky-text)]";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-4 right-4 sm:left-auto sm:right-6 sm:w-auto sm:min-w-[300px] sm:max-w-md z-[600] flex items-center gap-3 px-4 py-3.5 bg-[var(--bg-surface)] rounded-[var(--r-xl)] shadow-[var(--shadow-lg)] border border-[var(--rule-md)] animate-toast-in pointer-events-auto"
    >
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${badgeStyle}`}
        aria-hidden="true"
      >
        {type === ToastType.SUCCESS && <CheckCircle2 size={16} />}
        {type === ToastType.ERROR && <XCircle size={16} />}
        {type === ToastType.WARNING && <AlertCircle size={16} />}
        {type === ToastType.INFO && <Info size={16} />}
      </div>

      <span className="text-sm font-medium text-[var(--ink-1)] flex-1 min-w-0 leading-snug break-words">
        {message}
      </span>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          hideToast();
        }}
        aria-label="Đóng thông báo"
        className="shrink-0 text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors rounded-full p-1.5 min-w-[32px] min-h-[32px] flex items-center justify-center"
      >
        <X size={16} />
      </button>
    </div>
  );
};
