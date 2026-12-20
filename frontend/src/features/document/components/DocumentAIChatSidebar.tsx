import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, Sparkles, Trash2, X } from "lucide-react";
import { useAIChat } from "@/features/document/hooks/useAIChat";
import type { FileItem } from "@/features/document/types";
import { ConfirmModal } from "@shared/components/ui";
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
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const chatContext = useMemo(
    () =>
      file
        ? { type: "document" as const, file, classId }
        : classId
          ? { type: "classroom" as const, classId, className: "Lớp học" }
          : { type: "global" as const },
    [file, classId],
  );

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

  const handleOpenSource = useCallback((docId: number | string) => {
    window.open(`/documents/${docId}`, "_blank", "noopener,noreferrer");
  }, []);

  const subtitle =
    (file as (FileItem & { title?: string }) | null)?.title ||
    file?.name ||
    (classId ? "Tài liệu trong lớp học" : "Học liệu mở toàn hệ thống");

  return (
    <>
      <div className="h-14 shrink-0 flex items-center justify-between px-4 bg-[var(--bg-surface)] border-b border-[var(--rule)] gap-2">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div
            className="w-8 h-8 rounded-[var(--r-md)] bg-[var(--primary-fill)] text-[var(--primary)] border border-[var(--primary-border)] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Sparkles size={16} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-bold text-[var(--ink-1)] leading-tight">
              Trợ lý AI
            </h2>
            <p className="text-xs text-[var(--ink-3)] truncate" title={subtitle}>
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {messages.length > 1 && (
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              disabled={isClearingHistory || isLoading}
              aria-label="Xóa lịch sử trò chuyện"
              title="Xóa lịch sử trò chuyện"
              className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-md)] text-[var(--ink-3)] hover:text-[var(--red-text)] hover:bg-[var(--red-fill)] transition-[background-color,color] duration-140 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              {isClearingHistory ? (
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 size={16} aria-hidden="true" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trợ lý AI"
            title="Đóng"
            className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-md)] text-[var(--ink-3)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-[background-color,color] duration-140 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6 bg-[var(--bg-surface)] custom-scrollbar overscroll-contain">
        {isHistoryLoading && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 text-xs text-[var(--ink-3)] py-1"
          >
            <Loader2
              size={14}
              className="animate-spin text-[var(--primary)]"
              aria-hidden="true"
            />
            <span>Đang tải lịch sử trò chuyện…</span>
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
          <div role="status" aria-live="polite" className="flex gap-3 items-center">
            <div
              className="w-8 h-8 rounded-full bg-[var(--primary-solid)] text-white flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Sparkles size={15} />
            </div>
            <div className="flex items-center gap-2 text-sm text-[var(--ink-3)]">
              <Loader2 size={14} className="animate-spin text-[var(--primary)]" aria-hidden="true" />
              <span>Đang suy nghĩ…</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <ChatInputBar
        input={input}
        placeholder={
          file?.name
            ? "Đặt câu hỏi về tài liệu này…"
            : "Đặt câu hỏi cho trợ lý AI…"
        }
        isLoading={isLoading}
        retrievalMode={retrievalMode}
        onInputChange={setInput}
        onKeyDown={handleKeyDown}
        onSend={handleSend}
        onRetrievalModeChange={setRetrievalMode}
      />

      <ConfirmModal
        isOpen={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        onConfirm={async () => {
          setConfirmClearOpen(false);
          await handleClearHistory();
        }}
        isLoading={isClearingHistory}
        variant="danger"
        title="Xóa lịch sử trò chuyện?"
        description="Toàn bộ tin nhắn trong cuộc trò chuyện hiện tại sẽ bị xóa vĩnh viễn."
        confirmText="Xóa lịch sử"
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
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 top-14 bg-[var(--bg-overlay)] backdrop-blur-[1px] z-[510] xl:hidden modal-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Trợ lý AI"
        aria-hidden={!isOpen}
        className={[
          "fixed top-14 right-0 bottom-0 w-full sm:w-[440px] bg-[var(--bg-surface)] border-l border-[var(--rule)] z-[520] flex flex-col shadow-[var(--shadow-lg)]",
          "transition-transform duration-[280ms] ease-[var(--ease-drawer)]",
          isOpen ? "translate-x-0 pointer-events-auto" : "translate-x-full pointer-events-none",
        ].join(" ")}
      >
        {isOpen && (
          <DocumentAIChatContent
            key={`${file?.id ?? "none"}-${classId ?? "global"}`}
            file={file}
            classId={classId}
            onClose={onClose}
          />
        )}
      </aside>
    </>
  );
};
