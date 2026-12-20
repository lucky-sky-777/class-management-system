// src/features/document/components/DocumentAIChatSidebar.tsx
import React from "react";
import { Loader2, Sparkles, Trash2, X } from "lucide-react";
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
      {/* Header */}
      <div className="h-[64px] shrink-0 flex items-center justify-between px-6 bg-[var(--bg-surface)] border-b border-[var(--rule)]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-full bg-[var(--primary-fill)] flex items-center justify-center shrink-0">
            <Sparkles size={18} className="text-[var(--primary)]" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[15px] font-medium text-[var(--ink-1)] tracking-tight">
              Trợ lý AI
            </span>
            <span className="text-[12px] text-[var(--ink-2)] truncate max-w-[250px]">
              {(file as (FileItem & { title?: string }) | null)?.title ||
                file?.name ||
                "Hỗ trợ nhóm học"}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {messages.length > 1 && (
            <button
              type="button"
              onClick={handleClearHistory}
              disabled={isClearingHistory || isLoading}
              className="text-[var(--ink-3)] hover:text-rose-500 p-2 rounded-full hover:bg-rose-500/10 transition-colors disabled:opacity-50"
              title="Xóa lịch sử trò chuyện"
            >
              {isClearingHistory ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Trash2 size={18} />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="text-[var(--ink-3)] hover:text-[var(--ink-1)] p-2 rounded-full hover:bg-[var(--bg-surface-2)] transition-colors"
            title="Đóng"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-8 bg-[var(--bg-surface)] no-scrollbar">
        {isHistoryLoading && (
          <div className="flex items-center justify-center gap-2 text-xs text-[var(--ink-3)] py-1">
            <Loader2 size={14} className="animate-spin text-[var(--primary)]" />
            <span>Đang tải lịch sử trò chuyện...</span>
          </div>
        )}
        {messages.map((msg) => (
          <ChatMessageItem
            key={msg.id}
            message={msg}
            onOpenSource={handleOpenSource}
          />
        ))}

        {isLoading && (
          <div className="flex gap-4 items-center animate-in fade-in duration-300">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[var(--primary)] to-[var(--violet)] flex items-center justify-center shrink-0 shadow-[var(--shadow-sm)]">
              <Sparkles size={18} className="text-white animate-pulse" />
            </div>
            <div className="flex items-center gap-3 bg-transparent text-[var(--ink-2)] px-1 py-2">
              <span className="text-[14px] italic tracking-wide animate-pulse">
                Đang suy nghĩ
              </span>
              <span className="flex space-x-1 items-center h-4 translate-y-[2px]">
                <span className="h-1.5 w-1.5 bg-[var(--primary)] rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="h-1.5 w-1.5 bg-[var(--violet)] rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="h-1.5 w-1.5 bg-[var(--primary)] rounded-full animate-bounce"></span>
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <ChatInputBar
        input={input}
        placeholder={
          file?.name
            ? "Hỏi điều gì đó về tài liệu này..."
            : "Đặt câu hỏi cho AI..."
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
      {isOpen && (
        <div
          className="fixed inset-0 bg-[var(--bg-overlay)] backdrop-blur-sm z-[101] lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      <div
        className={`fixed top-[60px] right-0 bottom-0 w-[100%] lg:w-[480px] bg-[var(--bg-surface)] border-l border-[var(--rule)] z-[102] flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] shadow-[var(--shadow-lg)] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {isOpen && (
          <DocumentAIChatContent
            key={`${file?.id ?? "none"}-${classId ?? "global"}`}
            file={file}
            classId={classId}
            onClose={onClose}
          />
        )}
      </div>
    </>
  );
};
