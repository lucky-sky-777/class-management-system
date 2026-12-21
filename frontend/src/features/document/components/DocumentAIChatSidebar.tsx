import React from "react";
import { Loader2, MessageSquareText, Trash2, X } from "lucide-react";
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
      ? { type: "classroom" as const, classId, className: "Nhóm học" }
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
          <div className="w-8 h-8 rounded-[8px] bg-[var(--bg-surface-2)] border border-[var(--rule)] flex items-center justify-center shrink-0 text-[var(--ink-1)]">
            <MessageSquareText size={16} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[14px] font-semibold text-[var(--ink-1)] tracking-[-0.01em]">
              Trợ lý tài liệu
            </span>
            <span className="text-[12px] text-[var(--ink-3)] truncate max-w-[240px]">
              {(file as (FileItem & { title?: string }) | null)?.title ||
                file?.name ||
                "Hỗ trợ nhóm học"}
            </span>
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
              className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-colors disabled:opacity-50"
            >
              {isClearingHistory ? (
                <Loader2 size={15} className="animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 size={15} strokeWidth={1.75} />
              )}
            </button>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trợ lý"
            title="Đóng"
            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
          >
            <X size={17} strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6 bg-[var(--bg-surface)] overscroll-contain">
        {isHistoryLoading ? (
          <div className="flex items-center justify-center gap-2 text-[12px] text-[var(--ink-3)] py-1">
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
            <span>Đang tải lịch sử trò chuyện...</span>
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
          <div className="flex gap-3 items-center animate-fade-in">
            <div className="w-8 h-8 rounded-[8px] bg-[var(--bg-surface-2)] border border-[var(--rule)] flex items-center justify-center shrink-0 text-[var(--ink-2)]">
              <Loader2 size={15} className="animate-spin" aria-hidden="true" />
            </div>
            <span className="text-[13px] text-[var(--ink-3)]">
              Đang tìm thông tin trong tài liệu...
            </span>
          </div>
        ) : null}
        <div ref={messagesEndRef} />
      </div>

      <ChatInputBar
        input={input}
        placeholder={
          file?.name
            ? "Đặt câu hỏi về tài liệu này..."
            : "Đặt câu hỏi cho trợ lý..."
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
}) => {
  return (
    <>
      {isOpen ? (
        <div
          className="fixed inset-0 bg-[var(--scrim)] backdrop-blur-[2px] z-overlay lg:hidden animate-fade-in"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={`fixed top-[56px] right-0 bottom-0 w-full max-w-[440px] lg:static lg:h-full bg-[var(--bg-surface)] border-l border-[var(--rule)] z-modal lg:z-auto flex flex-col shrink-0 transition-[transform,width] duration-200 ease-drawer ${
          isOpen
            ? "translate-x-0 lg:w-[420px] xl:w-[440px]"
            : "translate-x-full lg:hidden"
        }`}
        aria-label="Trợ lý hỏi đáp tài liệu"
        aria-hidden={!isOpen}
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
};
