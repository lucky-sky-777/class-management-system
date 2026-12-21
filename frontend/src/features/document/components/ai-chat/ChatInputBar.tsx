import React, { useState } from "react";
import { Brain, Check, ChevronDown, Send, Zap } from "lucide-react";

type RetrievalMode = "STANDARD" | "HYDE";

interface ChatInputBarProps {
  input: string;
  placeholder: string;
  isLoading: boolean;
  retrievalMode: RetrievalMode;
  onInputChange: (value: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onSend: () => void;
  onRetrievalModeChange: (mode: RetrievalMode) => void;
}

export const ChatInputBar: React.FC<ChatInputBarProps> = ({
  input,
  placeholder,
  isLoading,
  retrievalMode,
  onInputChange,
  onKeyDown,
  onSend,
  onRetrievalModeChange,
}) => {
  const [isModeOpen, setIsModeOpen] = useState(false);

  return (
    <div className="p-4 bg-[var(--bg-surface)] border-t border-[var(--rule)]">
      <div className="relative flex flex-col bg-[var(--bg-surface-2)] rounded-2xl border border-[var(--rule-md)] focus-within:border-[var(--primary-text)] focus-within:bg-[var(--bg-surface)] overflow-visible transition-[border-color,background-color] duration-150">
        <textarea
          aria-label={placeholder}
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className="w-full bg-transparent text-[var(--ink-1)] text-base sm:text-[14px] px-4 py-3.5 pb-12 max-h-40 outline-none resize-none overflow-y-auto no-scrollbar placeholder:text-[var(--ink-4)] leading-relaxed"
          rows={1}
        />
        <div className="absolute bottom-2 left-2.5">
          {isModeOpen ? (
            <div
              role="menu"
              aria-label="Chế độ truy xuất"
              className="absolute bottom-11 left-0 z-50 w-[264px] p-1.5 bg-[var(--bg-surface)] border border-[var(--rule-md)] rounded-2xl shadow-[var(--shadow-lg)] animate-ui-dialog"
            >
              <div className="px-3 py-1.5 text-xs font-medium text-[var(--ink-3)]">
                Chế độ truy xuất
              </div>

              <button
                type="button"
                role="menuitemradio"
                aria-checked={retrievalMode === "STANDARD"}
                onClick={() => {
                  onRetrievalModeChange("STANDARD");
                  setIsModeOpen(false);
                }}
                className="w-full flex items-center gap-2.5 p-2.5 rounded-xl text-left hover:bg-[var(--bg-surface-2)] transition-colors"
              >
                <Zap size={16} className="shrink-0 text-[var(--ink-2)]" aria-hidden="true" />
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium text-[var(--ink-1)]">
                    Tiêu chuẩn
                  </div>
                  <div className="text-xs text-[var(--ink-3)]">
                    Truy xuất trực tiếp, phản hồi nhanh
                  </div>
                </div>
                {retrievalMode === "STANDARD" ? (
                  <Check size={15} className="text-[var(--primary-text)] shrink-0" aria-hidden="true" />
                ) : null}
              </button>

              <button
                type="button"
                role="menuitemradio"
                aria-checked={retrievalMode === "HYDE"}
                onClick={() => {
                  onRetrievalModeChange("HYDE");
                  setIsModeOpen(false);
                }}
                className="w-full flex items-center gap-2.5 p-2.5 rounded-xl text-left hover:bg-[var(--bg-surface-2)] transition-colors"
              >
                <Brain size={16} className="shrink-0 text-[var(--ink-2)]" aria-hidden="true" />
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium text-[var(--ink-1)]">
                    Nâng cao (HyDE)
                  </div>
                  <div className="text-xs text-[var(--ink-3)]">
                    Mở rộng ngữ nghĩa trước khi truy xuất
                  </div>
                </div>
                {retrievalMode === "HYDE" ? (
                  <Check size={15} className="text-[var(--primary-text)] shrink-0" aria-hidden="true" />
                ) : null}
              </button>
            </div>
          ) : null}

          <button
            type="button"
            disabled={isLoading}
            aria-expanded={isModeOpen}
            aria-haspopup="menu"
            onClick={() => setIsModeOpen((prev) => !prev)}
            className="flex items-center gap-1.5 px-2.5 h-8 rounded-full text-xs font-medium text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-3)] transition-colors disabled:opacity-50"
          >
            {retrievalMode === "HYDE" ? (
              <Brain size={14} aria-hidden="true" />
            ) : (
              <Zap size={14} aria-hidden="true" />
            )}
            <span>{retrievalMode === "HYDE" ? "Nâng cao" : "Tiêu chuẩn"}</span>
            <ChevronDown size={13} aria-hidden="true" />
          </button>
        </div>

        <div className="absolute bottom-2 right-2.5">
          <button
            type="button"
            onClick={onSend}
            aria-label="Gửi câu hỏi"
            disabled={!input.trim() || isLoading}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--ink-1)] text-[var(--canvas)] hover:opacity-90 disabled:bg-[var(--bg-surface-3)] disabled:text-[var(--ink-4)] disabled:cursor-not-allowed transition-colors"
          >
            <Send size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
      <p className="text-center mt-2 text-[11px] text-[var(--ink-3)]">
        Trợ lý AI có thể cung cấp thông tin không chính xác. Hãy kiểm chứng lại.
      </p>
    </div>
  );
};
