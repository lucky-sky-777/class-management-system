import { AlertTriangle, X, CheckCircle2, XCircle, Info } from "lucide-react";
import { ToastType } from "@shared/domain/enums";
import { useToastStore } from "@app/store/useToastStore";

export const GlobalToast = () => {
  const { isOpen, message, type, hideToast } = useToastStore();

  if (!isOpen) return null;

  const toneClass =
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
      aria-live={type === ToastType.ERROR ? "assertive" : "polite"}
      className="toast-surface fixed bottom-5 left-4 right-4 sm:left-1/2 sm:-translate-x-1/2 sm:right-auto sm:min-w-[300px] sm:max-w-[480px] z-[600] flex items-center gap-3 px-4 py-3 bg-[var(--bg-surface)] rounded-[var(--r-lg)] shadow-[var(--shadow-lg)] border border-[var(--rule-md)] pointer-events-auto"
    >
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${toneClass}`}
        aria-hidden="true"
      >
        {type === ToastType.SUCCESS && <CheckCircle2 size={16} />}
        {type === ToastType.ERROR && <XCircle size={16} />}
        {type === ToastType.WARNING && <AlertTriangle size={16} />}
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
        className="shrink-0 text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-[background-color,color] duration-150 rounded-full p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
};
