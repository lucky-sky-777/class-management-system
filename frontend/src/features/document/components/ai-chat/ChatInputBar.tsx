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
    <div className="p-3.5 bg-[var(--bg-surface)] border-t border-[var(--rule)] shrink-0">
      <div className="relative flex flex-col bg-[var(--bg-surface-2)] rounded-[var(--r-card)] border border-[var(--rule-md)] focus-within:border-[var(--accent)] focus-within:bg-[var(--bg-surface)] transition-colors">
        <textarea
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          aria-label="Nội dung câu hỏi"
          className="w-full bg-transparent text-[var(--ink-1)] text-[14px] px-4 pt-3 pb-12 max-h-36 outline-none resize-none overflow-y-auto placeholder:text-[var(--ink-4)] leading-relaxed"
          rows={1}
        />

        <div className="absolute bottom-2 left-2.5">
          {isModeOpen ? (
            <div className="absolute bottom-10 left-0 z-popover w-[256px] p-1.5 lg-glass-thick border border-[var(--rule-md)] rounded-[var(--r-card)] shadow-[var(--shadow-md)] animate-popover-in origin-bottom-left">
              <div className="px-2.5 py-1.5 text-[11px] font-medium text-[var(--ink-3)]">
                Chế độ truy xuất
              </div>

              <button
                type="button"
                onClick={() => {
                  onRetrievalModeChange("STANDARD");
                  setIsModeOpen(false);
                }}
                className="w-full flex items-center gap-2.5 p-2 rounded-[8px] text-left hover:bg-[var(--bg-surface-2)] transition-colors"
              >
                <Zap size={15} strokeWidth={1.75} className="text-[var(--ink-2)] shrink-0" aria-hidden="true" />
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium text-[var(--ink-1)]">Tiêu chuẩn</div>
                  <div className="text-[11px] text-[var(--ink-3)]">
                    Truy xuất trực tiếp, phản hồi nhanh
                  </div>
                </div>
                {retrievalMode === "STANDARD" ? (
                  <Check size={14} strokeWidth={2} className="text-[var(--accent-text)] shrink-0" aria-hidden="true" />
                ) : null}
              </button>

              <button
                type="button"
                onClick={() => {
                  onRetrievalModeChange("HYDE");
                  setIsModeOpen(false);
                }}
                className="w-full flex items-center gap-2.5 p-2 rounded-[8px] text-left hover:bg-[var(--bg-surface-2)] transition-colors"
              >
                <Brain size={15} strokeWidth={1.75} className="text-[var(--ink-2)] shrink-0" aria-hidden="true" />
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium text-[var(--ink-1)]">Nâng cao (HyDE)</div>
                  <div className="text-[11px] text-[var(--ink-3)]">
                    Mở rộng ngữ nghĩa trước khi truy xuất
                  </div>
                </div>
                {retrievalMode === "HYDE" ? (
                  <Check size={14} strokeWidth={2} className="text-[var(--accent-text)] shrink-0" aria-hidden="true" />
                ) : null}
              </button>
            </div>
          ) : null}

          <button
            type="button"
            disabled={isLoading}
            aria-expanded={isModeOpen}
            onClick={() => setIsModeOpen(!isModeOpen)}
            className="h-7 flex items-center gap-1.5 px-2.5 rounded-[7px] text-[12px] font-medium text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-3)] transition-colors disabled:opacity-50"
          >
            {retrievalMode === "HYDE" ? (
              <Brain size={13} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Zap size={13} strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>{retrievalMode === "HYDE" ? "Nâng cao" : "Tiêu chuẩn"}</span>
            <ChevronDown size={13} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <div className="absolute bottom-2 right-2">
          <button
            type="button"
            onClick={onSend}
            aria-label="Gửi câu hỏi"
            disabled={!input.trim() || isLoading}
            className="w-8 h-8 rounded-[8px] flex items-center justify-center bg-[var(--accent-fill)] text-white hover:bg-[var(--accent-hover)] disabled:bg-[var(--bg-surface-3)] disabled:text-[var(--ink-4)] disabled:cursor-not-allowed transition-colors"
          >
            <Send size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="text-center mt-2 text-[11px] text-[var(--ink-3)]">
        Phản hồi AI chỉ mang tính tham khảo. Hãy đối chiếu với tài liệu gốc.
      </p>
    </div>
  );
};
