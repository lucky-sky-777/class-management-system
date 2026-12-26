import { documentPath } from "@app/router/paths";
import React, { useCallback, useMemo, useState } from "react";
import { Icons } from "@shared/components/icons";
import { useAIChat } from "@/features/document/hooks/useAIChat";
import type { FileItem } from "@/features/document/types";
import { ConfirmModal, Drawer } from "@shared/components/ui";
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
          ? { type: "classroom" as const, classId, className: "Nhóm học" }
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
    window.open(documentPath(docId), "_blank", "noopener,noreferrer");
  }, []);

  const docUnavailableReason = file
    ? file.status === "ERROR"
      ? "Tài liệu này xử lý chưa thành công nên trợ lý AI chưa thể đọc được nội dung."
      : file.status === "UPLOADING"
        ? "Tài liệu đang được xử lý. Vui lòng quay lại sau ít phút."
        : file.embeddingStatus === "PENDING"
          ? "Trợ lý AI đang đọc tài liệu này. Tính năng hỏi đáp sẽ tự động sẵn sàng sau ít phút."
          : null
    : null;

  const subtitle =
    (file as (FileItem & { title?: string }) | null)?.title ||
    file?.name ||
    (classId ? "Tài liệu trong nhóm học" : "Học liệu mở toàn hệ thống");

  return (
    <>
      <Drawer
        isOpen={true}
        onClose={onClose}
        size="sm"
        title="Trợ lý AI"
        subtitle={subtitle}
        bodyClassName="flex flex-col p-0"
        headerActions={
          messages.length > 1 ? (
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              disabled={isClearingHistory || isLoading}
              aria-label="Xóa lịch sử trò chuyện"
              title="Xóa lịch sử trò chuyện"
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-ui-control text-ink-3 transition-colors hover:bg-danger/[0.12] hover:text-danger-text disabled:opacity-40"
            >
              {isClearingHistory ? (
                <Icons.Refresh size={16} className="animate-spin" />
              ) : (
                <Icons.Trash size={16} />
              )}
            </button>
          ) : undefined
        }
      >
        <div className="custom-scrollbar flex-1 space-y-5 overflow-y-auto px-4 py-5">
          {docUnavailableReason && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-ui-card border border-hairline bg-warning/[0.1] px-3.5 py-3 text-xs leading-relaxed text-warning-text"
            >
              <Icons.Clock size={16} className="mt-0.5 shrink-0" />
              <span>{docUnavailableReason}</span>
            </div>
          )}

          {isHistoryLoading && (
            <div
              role="status"
              className="flex items-center justify-center gap-2 py-1 text-xs text-ink-2"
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
            <div role="status" aria-live="polite" className="flex items-center gap-2.5">
              <div className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-accent-ink">
                <Icons.Assistant size={14} />
              </div>
              <div className="flex items-center gap-2 text-xs text-ink-2">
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
            docUnavailableReason
              ? "Trợ lý AI chưa sẵn sàng cho tài liệu này…"
              : file?.name
                ? "Đặt câu hỏi về tài liệu này…"
                : "Đặt câu hỏi cho trợ lý AI…"
          }
          isLoading={isLoading}
          disabled={Boolean(docUnavailableReason)}
          retrievalMode={retrievalMode}
          onInputChange={setInput}
          onKeyDown={(e) => {
            if (!docUnavailableReason) handleKeyDown(e);
          }}
          onSend={() => {
            if (!docUnavailableReason) handleSend();
          }}
          onRetrievalModeChange={setRetrievalMode}
        />
      </Drawer>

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
  if (!isOpen) return null;
  return (
    <DocumentAIChatContent
      key={`${file?.id ?? "none"}-${classId ?? "global"}`}
      file={file}
      classId={classId}
      onClose={onClose}
    />
  );
};
