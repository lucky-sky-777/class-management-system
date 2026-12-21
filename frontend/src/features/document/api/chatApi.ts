// src/features/document/api/chatApi.ts
import { apiClient } from "@services/api-client";
import type { ResponseDTO } from "@shared/types";
import type {
  FileItem,
  ChatContext,
  RagAnswerResponseDto,
  RagAskRequestDto,
  RagChatHistoryItemDto,
} from "@/features/document/types";

export const chatApi = {
  // 1. POST /api/rag/global: Global
  askGlobal: async (
    question: string,
    useHyde: boolean = false,
  ): Promise<RagAnswerResponseDto> => {
    const body: RagAskRequestDto = { question, useHyde };
    return apiClient.post<RagAnswerResponseDto>("/rag/global", body);
  },

  // 2. POST /api/rag/classes/{classId}: Classroom
  askInClass: async (
    classId: string | number,
    question: string,
    useHyde: boolean = false,
  ): Promise<RagAnswerResponseDto> => {
    const body: RagAskRequestDto = { question, useHyde };
    return apiClient.post<RagAnswerResponseDto>(
      `/rag/classes/${classId}`,
      body,
    );
  },

  // 3. POST /api/rag/classes/{classId}/documents/{documentId}: Document
  askInDocument: async (
    classId: string | number = 0,
    documentId: string | number,
    question: string,
    useHyde: boolean = false,
  ): Promise<RagAnswerResponseDto> => {
    const body: RagAskRequestDto = { question, useHyde };
    return apiClient.post<RagAnswerResponseDto>(
      `/rag/classes/${classId}/documents/${documentId}`,
      body,
    );
  },

  // Router gọi theo Context
  askByContext: async (
    context: ChatContext,
    question: string,
    useHyde: boolean = false,
  ): Promise<RagAnswerResponseDto> => {
    switch (context.type) {
      case "classroom":
        return chatApi.askInClass(context.classId, question, useHyde);

      case "document": {
        const classId = context.classId ?? 0;
        return chatApi.askInDocument(
          classId,
          context.file.id,
          question,
          useHyde,
        );
      }

      case "global":
      default:
        return chatApi.askGlobal(question, useHyde);
    }
  },

  // Lấy lịch sử trò chuyện theo Context
  getHistoryByContext: async (
    context: ChatContext,
    limit: number = 30,
  ): Promise<RagChatHistoryItemDto[]> => {
    let url = "/rag/global/history";
    if (context.type === "classroom") {
      url = `/rag/classes/${context.classId}/history`;
    } else if (context.type === "document") {
      const classId = context.classId ?? 0;
      url = `/rag/classes/${classId}/documents/${context.file.id}/history`;
    }

    const res = await apiClient.get<
      ResponseDTO<RagChatHistoryItemDto[]> | RagChatHistoryItemDto[]
    >(url, { params: { limit } });

    if (Array.isArray(res)) return res;
    if (res && Array.isArray(res.data)) return res.data;
    return [];
  },

  // Xóa lịch sử trò chuyện theo Context
  clearHistoryByContext: async (context: ChatContext): Promise<void> => {
    let url = "/rag/global/history";
    if (context.type === "classroom") {
      url = `/rag/classes/${context.classId}/history`;
    } else if (context.type === "document") {
      const classId = context.classId ?? 0;
      url = `/rag/classes/${classId}/documents/${context.file.id}/history`;
    }
    await apiClient.delete(url);
  },

  // Hàm tương thích ngược nếu còn chỗ dùng cũ
  askQuestion: async (
    question: string,
    file: FileItem | string | number,
    classId: string | number = 0,
    useHyde: boolean = false,
  ): Promise<RagAnswerResponseDto> => {
    const documentId = typeof file === "object" ? file.id : file;
    return chatApi.askInDocument(classId, documentId, question, useHyde);
  },
};
