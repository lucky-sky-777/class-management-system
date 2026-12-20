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
    <div className="p-4 sm:p-5 bg-[var(--bg-surface)] border-t border-[var(--rule)]">
      <div className="relative flex flex-col bg-[var(--bg-surface-2)] rounded-[var(--r-xl)] border border-[var(--rule-md)] focus-within:border-[var(--primary)] focus-within:bg-[var(--bg-surface)] focus-within:shadow-[var(--shadow-sm)] overflow-visible transition-all">
        <textarea
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className="w-full bg-transparent text-[var(--ink-1)] text-[15px] px-5 py-4 pb-14 max-h-40 outline-none resize-none overflow-y-auto no-scrollbar placeholder:text-[var(--ink-3)] leading-relaxed"
          rows={1}
        />
        <div className="absolute bottom-2.5 left-3">
          {isModeOpen && (
            <div className="absolute bottom-12 left-0 z-50 w-[280px] p-2 bg-[var(--bg-surface)] border border-[var(--rule)] rounded-xl shadow-lg">
              <div className="px-3 py-2 text-xs text-[var(--ink-3)]">
                Chế độ truy xuất
              </div>

              <button
                type="button"
                onClick={() => {
                  onRetrievalModeChange("STANDARD");
                  setIsModeOpen(false);
                }}
                className="w-full flex items-center gap-3 p-3 rounded-lg text-left hover:bg-[var(--bg-surface-2)] transition-colors"
              >
                <Zap size={18} />
                <div className="flex-1">
                  <div className="text-sm font-medium">Tiêu chuẩn</div>
                  <div className="text-xs text-[var(--ink-3)]">
                    Truy xuất trực tiếp, phản hồi nhanh
                  </div>
                </div>
                {retrievalMode === "STANDARD" && <Check size={16} />}
              </button>

              <button
                type="button"
                onClick={() => {
                  onRetrievalModeChange("HYDE");
                  setIsModeOpen(false);
                }}
                className="w-full flex items-center gap-3 p-3 rounded-lg text-left hover:bg-[var(--bg-surface-2)] transition-colors"
              >
                <Brain size={18} />
                <div className="flex-1">
                  <div className="text-sm font-medium">Nâng cao (HyDE)</div>
                  <div className="text-xs text-[var(--ink-3)]">
                    Mở rộng ngữ nghĩa trước khi truy xuất
                  </div>
                </div>
                {retrievalMode === "HYDE" && <Check size={16} />}
              </button>
            </div>
          )}

          <button
            type="button"
            disabled={isLoading}
            onClick={() => setIsModeOpen(!isModeOpen)}
            className="flex items-center gap-2 px-3 py-2 rounded-full text-xs font-medium text-[var(--ink-2)] hover:bg-[var(--bg-surface-3)] transition-colors disabled:opacity-50"
          >
            {retrievalMode === "HYDE" ? <Brain size={16} /> : <Zap size={16} />}
            {retrievalMode === "HYDE" ? "Nâng cao" : "Tiêu chuẩn"}
            <ChevronDown size={14} />
          </button>
        </div>
        <div className="absolute bottom-2.5 right-3 flex items-center gap-2">
          <button
            type="button"
            onClick={onSend}
            disabled={!input.trim() || isLoading}
            className="p-2.5 rounded-full bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] disabled:bg-[var(--bg-surface-3)] disabled:text-[var(--ink-4)] disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            <Send size={18} className="translate-x-[1px] translate-y-[1px]" />
          </button>
        </div>
      </div>
      <div className="text-center mt-3 mb-1">
        <span className="text-[11px] text-[var(--ink-3)] font-medium">
          Trợ lý AI có thể cung cấp thông tin không chính xác. Hãy kiểm chứng
          lại.
        </span>
      </div>
    </div>
  );
};
