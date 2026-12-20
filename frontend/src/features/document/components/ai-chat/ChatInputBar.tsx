import React, { useEffect, useRef, useState } from "react";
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
  const modeRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  }, [input]);

  useEffect(() => {
    if (!isModeOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (modeRef.current && !modeRef.current.contains(e.target as Node)) {
        setIsModeOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsModeOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isModeOpen]);

  return (
    <div className="p-3.5 bg-[var(--bg-surface)] border-t border-[var(--rule)] pb-safe">
      <div className="relative flex flex-col bg-[var(--bg-surface-2)] rounded-[var(--r-xl)] border border-[var(--rule-md)] focus-within:border-[var(--primary)] focus-within:bg-[var(--bg-surface)] focus-within:ring-2 focus-within:ring-[var(--primary)]/15 transition-[background-color,border-color,box-shadow] duration-150">
        <textarea
          ref={textareaRef}
          value={input}
          aria-label="Nhập câu hỏi cho trợ lý AI"
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          rows={1}
          className="w-full bg-transparent text-[var(--ink-1)] text-sm px-4 pt-3.5 pb-12 max-h-36 outline-none resize-none overflow-y-auto custom-scrollbar placeholder:text-[var(--ink-3)] leading-relaxed"
        />

        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between">
          <div className="relative" ref={modeRef}>
            {isModeOpen && (
              <div
                role="menu"
                className="popover-surface origin-bottom-left absolute bottom-full mb-2 left-0 z-[200] w-[264px] p-1.5 bg-[var(--bg-surface)] border border-[var(--rule-md)] rounded-[var(--r-lg)] shadow-[var(--shadow-lg)]"
              >
                <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">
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
                  className="w-full flex items-center gap-2.5 p-2.5 rounded-[var(--r-md)] text-left hover:bg-[var(--bg-surface-2)] transition-[background-color] duration-120"
                >
                  <Zap size={16} className="text-[var(--primary)] shrink-0" aria-hidden="true" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-[var(--ink-1)]">Tiêu chuẩn</div>
                    <div className="text-[11px] text-[var(--ink-3)]">
                      Truy xuất trực tiếp, phản hồi nhanh
                    </div>
                  </div>
                  {retrievalMode === "STANDARD" && (
                    <Check size={15} className="text-[var(--primary)] shrink-0" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={retrievalMode === "HYDE"}
                  onClick={() => {
                    onRetrievalModeChange("HYDE");
                    setIsModeOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 p-2.5 rounded-[var(--r-md)] text-left hover:bg-[var(--bg-surface-2)] transition-[background-color] duration-120"
                >
                  <Brain size={16} className="text-[var(--violet)] shrink-0" aria-hidden="true" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-[var(--ink-1)]">Nâng cao (HyDE)</div>
                    <div className="text-[11px] text-[var(--ink-3)]">
                      Mở rộng ngữ nghĩa trước khi truy xuất
                    </div>
                  </div>
                  {retrievalMode === "HYDE" && (
                    <Check size={15} className="text-[var(--primary)] shrink-0" aria-hidden="true" />
                  )}
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={isLoading}
              aria-expanded={isModeOpen}
              aria-haspopup="menu"
              onClick={() => setIsModeOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-3)] transition-[background-color,color] duration-140 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              {retrievalMode === "HYDE" ? (
                <Brain size={14} className="text-[var(--violet)]" aria-hidden="true" />
              ) : (
                <Zap size={14} className="text-[var(--primary)]" aria-hidden="true" />
              )}
              <span>{retrievalMode === "HYDE" ? "Nâng cao" : "Tiêu chuẩn"}</span>
              <ChevronDown size={13} aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={onSend}
            disabled={!input.trim() || isLoading}
            aria-label="Gửi câu hỏi"
            title="Gửi câu hỏi"
            className="h-8 w-8 inline-flex items-center justify-center rounded-full bg-[var(--primary-solid)] text-white hover:bg-[var(--primary-solid-hover)] disabled:bg-[var(--bg-surface-3)] disabled:text-[var(--ink-3)] disabled:cursor-not-allowed transition-[background-color,transform] duration-140 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            <Send size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="text-center mt-2 text-[11px] text-[var(--ink-3)]">
        Trợ lý AI có thể mắc lỗi. Hãy kiểm chứng thông tin quan trọng.
      </p>
    </div>
  );
};
