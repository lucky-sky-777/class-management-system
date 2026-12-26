import React, { useEffect, useRef } from "react";
import { Icons } from "@shared/components/icons";
import { DropdownMenu } from "@shared/components/ui";

type RetrievalMode = "STANDARD" | "HYDE";

interface ChatInputBarProps {
  input: string;
  placeholder: string;
  isLoading: boolean;
  disabled?: boolean;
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
  disabled = false,
  retrievalMode,
  onInputChange,
  onKeyDown,
  onSend,
  onRetrievalModeChange,
}) => {
  const isBlocked = disabled || isLoading;
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  }, [input]);

  return (
    <div className="pb-safe shrink-0 border-t border-hairline bg-surface p-3.5">
      <div className="relative flex flex-col rounded-ui-card border border-hairline bg-surface transition-colors focus-within:border-accent-strong focus-within:ring-2 focus-within:ring-accent-strong/20">
        <textarea
          ref={textareaRef}
          value={input}
          disabled={disabled}
          aria-label="Nhập câu hỏi cho trợ lý AI"
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          rows={1}
          className="custom-scrollbar max-h-36 w-full resize-none overflow-y-auto bg-transparent px-3.5 pt-3 pb-11 text-sm text-ink outline-none placeholder:text-ink-3 disabled:cursor-not-allowed disabled:opacity-60"
        />

        <div className="absolute right-2 bottom-2 left-2 flex items-center justify-between">
          <DropdownMenu
            align="left"
            side="top"
            trigger={({ onClick, "aria-expanded": expanded, "aria-haspopup": haspopup }) => (
              <button
                type="button"
                onClick={onClick}
                aria-expanded={expanded}
                aria-haspopup={haspopup}
                disabled={isBlocked}
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-ui-control border border-hairline bg-canvas-subtle px-2.5 text-xs font-medium text-ink-2 transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
              >
                {retrievalMode === "HYDE" ? (
                  <Icons.Cpu size={13} />
                ) : (
                  <Icons.Bolt size={13} />
                )}
                <span>{retrievalMode === "HYDE" ? "Nâng cao" : "Tiêu chuẩn"}</span>
                <Icons.ChevronDown size={12} />
              </button>
            )}
            items={[
              {
                id: "standard",
                label: "Tiêu chuẩn (nhanh)",
                icon: <Icons.Bolt size={15} />,
                onSelect: () => onRetrievalModeChange("STANDARD"),
              },
              {
                id: "hyde",
                label: "Nâng cao (HyDE)",
                icon: <Icons.Cpu size={15} />,
                onSelect: () => onRetrievalModeChange("HYDE"),
              },
            ]}
          />

          <button
            type="button"
            onClick={onSend}
            disabled={!input.trim() || isBlocked}
            aria-label="Gửi câu hỏi"
            title="Gửi câu hỏi"
            className="grid size-8 cursor-pointer place-items-center rounded-ui-control bg-accent text-accent-ink transition-colors hover:bg-accent-fill/90 disabled:cursor-not-allowed disabled:bg-canvas-subtle disabled:text-ink-3 disabled:opacity-60"
          >
            <Icons.Send size={15} />
          </button>
        </div>
      </div>

      <p className="mt-2 text-center text-[11px] text-ink-3">
        Trợ lý AI có thể mắc lỗi. Hãy kiểm chứng thông tin quan trọng.
      </p>
    </div>
  );
};
