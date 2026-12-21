import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import * as Icons from "@/components/lg/icons";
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
      <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-hairline bg-surface px-4">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent-strong">
            <Icons.Assistant size={17} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-ink">Trợ lý AI</h2>
            <p className="truncate text-xs text-ink-3" title={subtitle}>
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
              className="cm-hit grid size-8 cursor-pointer place-items-center rounded-lg text-ink-3 hover:bg-danger/10 hover:text-danger-text disabled:opacity-40"
            >
              {isClearingHistory ? (
                <Icons.Refresh size={15} className="animate-spin" />
              ) : (
                <Icons.Trash size={15} />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trợ lý AI"
            title="Đóng (Esc)"
            className="cm-hit grid size-8 cursor-pointer place-items-center rounded-lg text-ink-3 hover:bg-surface-2 hover:text-ink"
          >
            <Icons.X size={18} />
          </button>
        </div>
      </div>

      <div className="custom-scrollbar flex-1 space-y-5 overflow-y-auto bg-canvas/40 px-4 py-5">
        {isHistoryLoading && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 py-1 text-xs text-ink-3"
          >
            <Icons.Refresh size={13} className="animate-spin" />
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
            <div className="grid size-8 shrink-0 place-items-center rounded-full bg-accent-fill text-accent-ink">
              <Icons.Assistant size={15} />
            </div>
            <div className="flex items-center gap-2 text-xs text-ink-2">
              <Icons.Refresh size={13} className="animate-spin" />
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

  if (typeof document === "undefined" || !isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-modal flex justify-end">
      <div
        className="absolute inset-0 bg-scrim"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        aria-label="Trợ lý AI"
        className="relative flex h-dvh w-full max-w-md flex-col border-l border-hairline bg-surface shadow-elev-3"
      >
        <DocumentAIChatContent
          key={`${file?.id ?? "none"}-${classId ?? "global"}`}
          file={file}
          classId={classId}
          onClose={onClose}
        />
      </aside>
    </div>,
    document.body,
  );
};
