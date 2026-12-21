// src/features/document/hooks/useAIChat.ts
import { useState, useRef, useEffect } from "react";
import type {
  Message,
  FileItem,
  ChatContext,
  DocumentSourceDto,
} from "@/features/document/types";
import { chatApi } from "@/features/document/api/chatApi";

export type RetrievalMode = "STANDARD" | "HYDE";

const normalizeContext = (
  param: ChatContext | FileItem | null,
  classId?: string | number,
): ChatContext => {
  if (param && typeof param === "object" && "type" in param) {
    return param as ChatContext;
  }

  if (param && "name" in param) {
    return {
      type: "document",
      file: param as FileItem,
      classId,
    };
  }

  if (classId) {
    return {
      type: "classroom",
      classId,
      className: "Nhóm học",
    };
  }

  return {
    type: "global",
  };
};

const getInitialGreeting = (ctx: ChatContext): string => {
  switch (ctx.type) {
    case "document":
      return ctx.file
        ? `Chào bạn! Mình là trợ lý AI. Mình đã sẵn sàng hỗ trợ về tài liệu "${ctx.file.name}". Bạn muốn hỏi gì về tài liệu này?`
        : "Vui lòng chọn tài liệu để bắt đầu đặt câu hỏi.";
    case "classroom":
      return `Chào bạn! Mình là trợ lý AI hỗ trợ nhóm học "${ctx.className}". Bạn cần giải đáp điều gì về chủ đề này?`;
    case "global":
    default:
      return "Chào bạn! Mình là trợ lý AI toàn hệ thống. Bạn có thể hỏi mình bất kỳ câu hỏi nào!";
  }
};

const getContextKey = (ctx: ChatContext): string => {
  switch (ctx.type) {
    case "document":
      return `doc-${ctx.file?.id ?? "none"}-${ctx.classId ?? "0"}`;
    case "classroom":
      return `class-${ctx.classId}`;
    case "global":
    default:
      return "global";
  }
};

export const useAIChat = (
  contextOrFile: ChatContext | FileItem | null,
  legacyClassId?: string | number,
) => {
  const context = normalizeContext(contextOrFile, legacyClassId);
  const contextKey = getContextKey(context);
  const canLoadHistory = !(context.type === "document" && !context.file?.id);

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isClearingHistory, setIsClearingHistory] = useState(false);
  const [retrievalMode, setRetrievalMode] = useState<RetrievalMode>("STANDARD");

  const [historyState, setHistoryState] = useState<{
    key: string;
    items: Message[];
  } | null>(null);
  const [sessionState, setSessionState] = useState<{
    key: string;
    items: Message[];
  }>({ key: contextKey, items: [] });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const contextRef = useRef(context);

  useEffect(() => {
    contextRef.current = context;
  }, [context]);

  // Nạp lại lịch sử chat từ DB mỗi khi ngữ cảnh (tài liệu / lớp / toàn hệ thống) thay đổi
  useEffect(() => {
    if (!canLoadHistory) return;

    let isCancelled = false;

    chatApi
      .getHistoryByContext(contextRef.current)
      .then((rows) => {
        if (isCancelled) return;
        const mapped: Message[] = [];
        for (const item of rows) {
          mapped.push({
            id: `hist-${item.id}-u`,
            sender: "user",
            text: item.question,
          });
          mapped.push({
            id: `hist-${item.id}-a`,
            sender: "ai",
            text: item.answer,
          });
        }
        setHistoryState({ key: contextKey, items: mapped });
      })
      .catch((err) => {
        if (isCancelled) return;
        console.warn("Không thể tải lịch sử chat AI:", err);
        setHistoryState({ key: contextKey, items: [] });
      });

    return () => {
      isCancelled = true;
    };
  }, [contextKey, canLoadHistory]);

  const isHistoryLoading =
    canLoadHistory && historyState?.key !== contextKey;
  const historyMessages =
    historyState?.key === contextKey ? historyState.items : [];
  const sessionMessages =
    sessionState.key === contextKey ? sessionState.items : [];

  const welcomeMessage: Message = {
    id: "welcome",
    sender: "ai",
    text: getInitialGreeting(context),
  };

  const messages: Message[] = [
    welcomeMessage,
    ...historyMessages,
    ...sessionMessages,
  ];

  // Cuộn thanh trượt xuống tin nhắn mới nhất
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isLoading]);

  // Xử lý gửi câu hỏi
  const handleSend = async () => {
    const questionText = input.trim();
    if (!questionText || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: "user",
      text: questionText,
    };

    setSessionState((prev) => ({
      key: contextKey,
      items: prev.key === contextKey ? [...prev.items, userMessage] : [userMessage],
    }));
    setInput("");
    setIsLoading(true);

    try {
      const res = await chatApi.askByContext(
        context,
        questionText,
        retrievalMode === "HYDE",
      );

      const rawData = res as unknown as {
        answer?: string;
        sources?: DocumentSourceDto[];
        data?: {
          answer?: string;
          sources?: DocumentSourceDto[];
          data?: { answer?: string };
        };
      };

      const answerContent =
        rawData?.answer ||
        rawData?.data?.answer ||
        rawData?.data?.data?.answer ||
        (typeof res === "string" ? res : null) ||
        "AI không thể tìm thấy câu trả lời phù hợp.";

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        text: answerContent,
        sources: rawData?.sources || rawData?.data?.sources,
      };

      setSessionState((prev) => ({
        key: contextKey,
        items: prev.key === contextKey ? [...prev.items, aiMessage] : [aiMessage],
      }));
    } catch (error) {
      console.error("Lỗi khi kết nối với AI:", error);
      const errMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        text: "Đã có lỗi xảy ra khi xử lý yêu cầu. Vui lòng thử lại sau.",
      };
      setSessionState((prev) => ({
        key: contextKey,
        items: prev.key === contextKey ? [...prev.items, errMsg] : [errMsg],
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (isClearingHistory || isLoading) return;
    setIsClearingHistory(true);
    try {
      await chatApi.clearHistoryByContext(context);
      setHistoryState({ key: contextKey, items: [] });
      setSessionState({ key: contextKey, items: [] });
    } catch (error) {
      console.error("Lỗi khi xóa lịch sử chat AI:", error);
    } finally {
      setIsClearingHistory(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return {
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
  };
};

export default useAIChat;
