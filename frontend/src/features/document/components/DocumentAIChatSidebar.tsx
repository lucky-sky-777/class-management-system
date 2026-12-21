import React from "react";
import { Loader2, MessageSquare, Trash2, X } from "lucide-react";
import { useAIChat } from "@/features/document/hooks/useAIChat";
import type { FileItem } from "@/features/document/types";
import { ChatMessageItem } from "./ai-chat/ChatMessageItem";
import { ChatInputBar } from "./ai-chat/ChatInputBar";

interface DocumentAIChatSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  file: FileItem | null;
  classId?: string | number;
}

const DocumentAIChatContent: React.FC<{
  file: FileItem | null;
  classId?: string | number;
  onClose: () => void;
}> = ({ file, classId, onClose }) => {
  const chatContext = file
    ? { type: "document" as const, file, classId }
    : classId
      ? { type: "classroom" as const, classId, className: "Lớp học" }
      : { type: "global" as const };

  const {
    input,
    setInput,
    isLoading,
    isHistoryLoading,
    isClearingHistory,
    messages,
    messagesEndRef,
    handleSend,
    handleClearHistory,
    handleKeyDown,
    retrievalMode,
    setRetrievalMode,
  } = useAIChat(chatContext);

  const handleOpenSource = (docId: number | string) => {
    window.open(`/documents/${docId}`, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <div className="h-[56px] shrink-0 flex items-center justify-between px-4 bg-[var(--bg-surface)] border-b border-[var(--rule)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-8 h-8 rounded-[10px] bg-[var(--bg-surface-2)] text-[var(--ink-1)] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <MessageSquare size={16} strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <h2 className="text-[14px] font-semibold text-[var(--ink-1)] leading-5">
              Trợ lý AI
            </h2>
            <p className="text-[12px] text-[var(--ink-3)] truncate max-w-[240px]">
              {file?.name || (classId ? "Hỗ trợ lớp học" : "Hỏi trên toàn hệ thống")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {messages.length > 1 ? (
            <button
              type="button"
              onClick={handleClearHistory}
              disabled={isClearingHistory || isLoading}
              aria-label="Xóa lịch sử trò chuyện"
              title="Xóa lịch sử trò chuyện"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-colors disabled:opacity-50"
            >
              {isClearingHistory ? (
                <Loader2 size={15} className="animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 size={15} aria-hidden="true" />
              )}
            </button>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trợ lý AI"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6 bg-[var(--bg-surface)]">
        {isHistoryLoading ? (
          <div className="flex items-center justify-center gap-2 text-[12px] text-[var(--ink-3)] py-2">
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
            <span>Đang tải lịch sử…</span>
          </div>
        ) : null}

        {messages.map((msg) => (
          <ChatMessageItem
            key={msg.id}
            message={msg}
            onOpenSource={handleOpenSource}
          />
        ))}

        {isLoading ? (
          <div
            className="flex items-center gap-2.5 text-[13px] text-[var(--ink-3)]"
            role="status"
            aria-live="polite"
          >
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
            <span>Đang trả lời…</span>
          </div>
        ) : null}
        <div ref={messagesEndRef} />
      </div>

      <ChatInputBar
        input={input}
        placeholder={
          file?.name
            ? "Hỏi về tài liệu này…"
            : "Đặt câu hỏi cho trợ lý AI…"
        }
        isLoading={isLoading}
        retrievalMode={retrievalMode}
        onInputChange={setInput}
        onKeyDown={handleKeyDown}
        onSend={handleSend}
        onRetrievalModeChange={setRetrievalMode}
      />
    </>
  );
};

export const DocumentAIChatSidebar: React.FC<DocumentAIChatSidebarProps> = ({
  isOpen,
  onClose,
  file,
  classId,
}) => (
  <>
    {isOpen ? (
      <div
        className="fixed inset-0 bg-[var(--scrim)] z-[65] lg:hidden animate-ui-fade"
        onClick={onClose}
        aria-hidden="true"
      />
    ) : null}

    <aside
      aria-label="Trợ lý AI"
      aria-hidden={!isOpen}
      className={[
        "fixed top-[56px] right-0 bottom-0 w-full max-w-[440px] bg-[var(--bg-surface)] border-l border-[var(--rule)] z-[70] flex flex-col",
        "transition-transform duration-200 ease-[var(--ease-drawer)] shadow-[var(--shadow-lg)]",
        isOpen ? "translate-x-0 pointer-events-auto" : "translate-x-full pointer-events-none",
      ].join(" ")}
    >
      {isOpen ? (
        <DocumentAIChatContent
          key={`${file?.id ?? "none"}-${classId ?? "global"}`}
          file={file}
          classId={classId}
          onClose={onClose}
        />
      ) : null}
    </aside>
  </>
);
