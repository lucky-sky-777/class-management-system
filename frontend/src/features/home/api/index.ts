import type {
  ClassItems,
  ClassResponse,
  ClassIdResponse,
  ClassMember,
  JoinClassResult,
  RecentGroupDocument,
} from "@features/home/types";
import { apiClient } from "@services/api-client";
import type { ResponseDTO } from "@shared/types";

export const MOCK_RECENT_DOCUMENTS: RecentGroupDocument[] = [
  {
    id: 1,
    title: "Tài liệu NCKHSV 2026 - 2027.docx",
    authorName: "Đặng Phong Hào",
    createdAt: "2 giờ trước",
    groupName: "KTPM46",
    fileExtension: "docx",
  },
  {
    id: 2,
    title: "Slide_BaoCao_TienDo.pptx",
    authorName: "Nguyễn Văn A",
    createdAt: "5 giờ trước",
    groupName: "Đồ án chuyên ngành",
    fileExtension: "pptx",
  },
  {
    id: 3,
    title: "SoDo_KienTruc_HeThong.png",
    authorName: "Trần Thị B",
    createdAt: "1 ngày trước",
    groupName: "Cộng đồng lập trình",
    fileExtension: "png",
  },
  {
    id: 4,
    title: "Demo_ChucNang_App.mp4",
    authorName: "Lê Văn C",
    createdAt: "2 ngày trước",
    groupName: "Nhóm Kỹ Thuật",
    fileExtension: "mp4",
  },
];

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

  getClasses: async (): Promise<ClassItems[]> => {
    const response = await apiClient.get<ResponseDTO<ClassItems[]>>("/classes");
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
    return apiClient.delete<ResponseDTO<ClassIdResponse>>(
      `/classes/${classId}`,
    );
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
  ): Promise<ResponseDTO<ClassMember[]>> => {
    return apiClient.get<ResponseDTO<ClassMember[]>>(
      `/classes/${classId}/members`,
    );
  },

  getSuggestedClasses: async (
    limit: number = 10,
  ): Promise<ResponseDTO<ClassItems[]>> => {
    return apiClient.get<ResponseDTO<ClassItems[]>>("/classes/suggestions", {
      params: { limit },
    });
  },

  getRecentDocuments: async (): Promise<ResponseDTO<RecentGroupDocument[]>> => {
    return {
      success: true,
      message: "Lấy tài liệu mới thành công",
      data: MOCK_RECENT_DOCUMENTS,
      code: 200,
      time: new Date().toISOString(),
    };
  },
};
