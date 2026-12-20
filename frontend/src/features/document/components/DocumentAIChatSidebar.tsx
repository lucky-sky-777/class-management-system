import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Glass, Icons, usePrefersReducedMotion } from "@/components/lg";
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
      <div className="flex h-toolbar shrink-0 items-center justify-between gap-2 border-b border-hairline px-4">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <Icons.Assistant size={20} className="shrink-0 text-ink" />
          <div className="min-w-0 flex-1">
            <h2 className="text-ui-headline text-ink">Trợ lý AI</h2>
            <p className="truncate text-ui-caption text-ink-2" title={subtitle}>
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {messages.length > 1 && (
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              disabled={isClearingHistory || isLoading}
              aria-label="Xóa lịch sử trò chuyện"
              title="Xóa lịch sử trò chuyện"
              className="lg-toolbar__btn lg-hit text-ink-2 hover:text-danger-text disabled:opacity-40"
            >
              {isClearingHistory ? (
                <Icons.Refresh size={16} className="animate-spin" />
              ) : (
                <Icons.Trash size={16} />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trợ lý AI"
            title="Đóng"
            className="lg-toolbar__btn lg-hit"
          >
            <Icons.X size={18} />
          </button>
        </div>
      </div>

      <div className="custom-scrollbar flex-1 space-y-5 overflow-y-auto px-4 py-5">
        {isHistoryLoading && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 py-1 text-ui-caption text-ink-2"
          >
            <Icons.Refresh size={14} className="animate-spin" />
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
          <div role="status" aria-live="polite" className="flex items-center gap-3">
            <div className="grid size-8 shrink-0 place-items-center rounded-pill bg-ink text-canvas">
              <Icons.Assistant size={15} />
            </div>
            <div className="flex items-center gap-2 text-ui-callout text-ink-2">
              <Icons.Refresh size={14} className="animate-spin" />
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
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-overlay bg-scrim xl:hidden"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.aside
            aria-label="Trợ lý AI"
            initial={reduce ? { opacity: 0 } : { x: "105%" }}
            animate={reduce ? { opacity: 1 } : { x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: "105%" }}
            transition={{ type: "spring", duration: 0.45, bounce: 0.08 }}
            className="fixed inset-y-app-inset right-app-inset z-modal flex w-96 max-w-full flex-col"
          >
            <Glass
              variant="thick"
              shape="card"
              className="flex h-full flex-col overflow-hidden rounded-ui-panel"
            >
              <DocumentAIChatContent
                key={`${file?.id ?? "none"}-${classId ?? "global"}`}
                file={file}
                classId={classId}
                onClose={onClose}
              />
            </Glass>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
