import type {
  ClassItems,
  ClassResponse,
  ClassIdResponse,
  ClassMember,
  JoinClassResult,
} from "@features/home/types";
import type { DocumentResponseDto } from "@features/document/types";
import { apiClient } from "@services/api-client";
import type { ResponseDTO } from "@shared/types";

export const homeAPI = {
  createClass: async (
    data: Omit<ClassResponse, "id">,
  ): Promise<ResponseDTO<ClassResponse>> => {
    return apiClient.post<ResponseDTO<ClassResponse>>("/classes", data);
  },

  joinClass: async (code: string): Promise<ResponseDTO<JoinClassResult>> => {
    return apiClient.post<ResponseDTO<JoinClassResult>>("/classes/join", {
      class_code: code,
    });
  },

  getClasses: async (signal?: AbortSignal): Promise<ClassItems[]> => {
    const response = await apiClient.get<ResponseDTO<ClassItems[]>>("/classes", {
      signal,
    });
    return response.data || [];
  },

  leaveClass: async (
    classId: number,
  ): Promise<ResponseDTO<ClassIdResponse>> => {
    return apiClient.delete<ResponseDTO<ClassIdResponse>>(
      `/classes/${classId}/leave`,
    );
  },

  deleteClass: async (
    classId: number,
  ): Promise<ResponseDTO<ClassIdResponse>> => {
    return apiClient.delete<ResponseDTO<ClassIdResponse>>(`/classes/${classId}`);
  },

  updateClass: async (
    classId: number,
    data: Partial<ClassResponse>,
  ): Promise<ResponseDTO<ClassResponse>> => {
    return apiClient.patch<ResponseDTO<ClassResponse>>(
      `/classes/${classId}`,
      data,
    );
  },

  getClassMembers: async (
    classId: number,
    signal?: AbortSignal,
  ): Promise<ResponseDTO<ClassMember[]>> => {
    return apiClient.get<ResponseDTO<ClassMember[]>>(
      `/classes/${classId}/members`,
      { signal },
    );
  },

  getSuggestedClasses: async (
    limit = 10,
    signal?: AbortSignal,
  ): Promise<ResponseDTO<ClassItems[]>> => {
    return apiClient.get<ResponseDTO<ClassItems[]>>("/classes/suggestions", {
      params: { limit },
      signal,
    });
  },

  getRecentDocuments: async (
    limit = 12,
    classId?: string | number,
    signal?: AbortSignal,
  ): Promise<ResponseDTO<DocumentResponseDto[]>> => {
    return apiClient.get<ResponseDTO<DocumentResponseDto[]>>(
      "/documents/recent",
      {
        params: {
          limit,
          ...(classId ? { classId } : {}),
        },
        signal,
      },
    );
  },
};
