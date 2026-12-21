import { apiClient } from "@services/api-client";
import type { ResponseDTO } from "@shared/types";
import type {
  FileItem,
  ChatContext,
  RagAnswerResponseDto,
  RagAskRequestDto,
  RagChatHistoryItemDto,
} from "@/features/document/types";

function unwrapAnswer(
  res: ResponseDTO<RagAnswerResponseDto> | RagAnswerResponseDto,
): RagAnswerResponseDto {
  if ("data" in res && res.data && typeof res.data === "object") {
    return res.data;
  }
  return res as RagAnswerResponseDto;
}

export const chatApi = {
  askGlobal: async (
    question: string,
    useHyde = false,
  ): Promise<RagAnswerResponseDto> => {
    const body: RagAskRequestDto = { question, useHyde };
    const res = await apiClient.post<
      ResponseDTO<RagAnswerResponseDto> | RagAnswerResponseDto
    >("/rag/global", body);
    return unwrapAnswer(res);
  },

  askInClass: async (
    classId: string | number,
    question: string,
    useHyde = false,
  ): Promise<RagAnswerResponseDto> => {
    const body: RagAskRequestDto = { question, useHyde };
    const res = await apiClient.post<
      ResponseDTO<RagAnswerResponseDto> | RagAnswerResponseDto
    >(`/rag/classes/${classId}`, body);
    return unwrapAnswer(res);
  },

  askInDocument: async (
    classId: string | number = 0,
    documentId: string | number,
    question: string,
    useHyde = false,
  ): Promise<RagAnswerResponseDto> => {
    const body: RagAskRequestDto = { question, useHyde };
    const res = await apiClient.post<
      ResponseDTO<RagAnswerResponseDto> | RagAnswerResponseDto
    >(`/rag/classes/${classId}/documents/${documentId}`, body);
    return unwrapAnswer(res);
  },

  askByContext: async (
    context: ChatContext,
    question: string,
    useHyde = false,
  ): Promise<RagAnswerResponseDto> => {
    switch (context.type) {
      case "classroom":
        return chatApi.askInClass(context.classId, question, useHyde);
      case "document":
        return chatApi.askInDocument(
          context.classId ?? 0,
          context.file.id,
          question,
          useHyde,
        );
      case "global":
      default:
        return chatApi.askGlobal(question, useHyde);
    }
  },

  getHistoryByContext: async (
    context: ChatContext,
    limit = 30,
    signal?: AbortSignal,
  ): Promise<RagChatHistoryItemDto[]> => {
    let url = "/rag/global/history";
    if (context.type === "classroom") {
      url = `/rag/classes/${context.classId}/history`;
    } else if (context.type === "document") {
      url = `/rag/classes/${context.classId ?? 0}/documents/${context.file.id}/history`;
    }

    const res = await apiClient.get<ResponseDTO<RagChatHistoryItemDto[]>>(url, {
      params: { limit },
      signal,
    });
    return Array.isArray(res?.data) ? res.data : [];
  },

  clearHistoryByContext: async (context: ChatContext): Promise<void> => {
    let url = "/rag/global/history";
    if (context.type === "classroom") {
      url = `/rag/classes/${context.classId}/history`;
    } else if (context.type === "document") {
      url = `/rag/classes/${context.classId ?? 0}/documents/${context.file.id}/history`;
    }
    await apiClient.delete(url);
  },

  askQuestion: async (
    question: string,
    file: FileItem | string | number,
    classId: string | number = 0,
    useHyde = false,
  ): Promise<RagAnswerResponseDto> => {
    const documentId = typeof file === "object" ? file.id : file;
    return chatApi.askInDocument(classId, documentId, question, useHyde);
  },
};
