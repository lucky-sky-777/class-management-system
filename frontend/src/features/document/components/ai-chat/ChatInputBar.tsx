import React, { useEffect, useRef } from "react";
import { Icons, Menu } from "@/components/lg";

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
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  }, [input]);

  return (
    <div className="pb-safe shrink-0 border-t border-hairline p-3.5">
      <div className="relative flex flex-col rounded-ui-card border border-hairline bg-surface focus-within:border-accent-strong focus-within:ring-2 focus-within:ring-accent/20">
        <textarea
          ref={textareaRef}
          value={input}
          aria-label="Nhập câu hỏi cho trợ lý AI"
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          rows={1}
          className="custom-scrollbar max-h-36 w-full resize-none overflow-y-auto bg-transparent px-3.5 pt-3 pb-11 text-ui-body text-ink outline-none placeholder:text-ink-3"
        />

        <div className="absolute right-2 bottom-2 left-2 flex items-center justify-between">
          <Menu
            align="start"
            label="Chế độ truy xuất"
            trigger={(props) => (
              <button
                type="button"
                {...props}
                disabled={isLoading}
                className="inline-flex h-control-xs items-center gap-1.5 rounded-pill px-2.5 text-ui-caption font-medium text-ink-2 hover:bg-ink/5 hover:text-ink disabled:opacity-40"
              >
                {retrievalMode === "HYDE" ? (
                  <Icons.Cpu size={14} />
                ) : (
                  <Icons.Bolt size={14} />
                )}
                <span>{retrievalMode === "HYDE" ? "Nâng cao" : "Tiêu chuẩn"}</span>
                <Icons.ChevronDown size={12} />
              </button>
            )}
            items={[
              {
                label: "Tiêu chuẩn (nhanh)",
                icon: <Icons.Bolt size={16} />,
                onSelect: () => onRetrievalModeChange("STANDARD"),
              },
              {
                label: "Nâng cao (HyDE)",
                icon: <Icons.Cpu size={16} />,
                onSelect: () => onRetrievalModeChange("HYDE"),
              },
            ]}
          />

          <button
            type="button"
            onClick={onSend}
            disabled={!input.trim() || isLoading}
            aria-label="Gửi câu hỏi"
            title="Gửi câu hỏi"
            className="lg-press grid size-control-sm place-items-center rounded-pill bg-accent-fill text-accent-ink disabled:bg-surface-3 disabled:text-ink-3"
          >
            <Icons.Send size={15} />
          </button>
        </div>
      </div>

      <p className="mt-2 text-center text-ui-caption text-ink-2">
        Trợ lý AI có thể mắc lỗi. Hãy kiểm chứng thông tin quan trọng.
      </p>
    </div>
  );
};
