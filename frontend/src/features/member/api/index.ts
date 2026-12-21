import { apiClient } from "@services/api-client";
import type {
  Member,
  MemberRole,
  ClassRoleAndPermissionListResponse,
} from "@features/member/types";
import type { PermissionCode } from "@shared/domain/enums";
import type { ResponseDTO } from "@shared/types";

interface RawMember {
  user_id: string | number;
  user_display_name?: string;
  username?: string;
  user_avatar_url?: string;
  role?: string;
  joined_at?: string;
  is_owner?: boolean;
  permissions?: PermissionCode[];
}

interface RawClassData {
  owner_user_id?: string | number;
}

interface RawPendingRequest {
  id: number;
  user_id: string | number;
  user_display_name?: string;
  user_avatar_url?: string;
  status?: string;
  created_at?: string;
}

export const memberAPI = {
  getMembers: async (classId: string, signal?: AbortSignal): Promise<Member[]> => {
    const [resMembers, resClass] = await Promise.all([
      apiClient.get<ResponseDTO<RawMember[]>>(`/classes/${classId}/members`, {
        signal,
      }),
      apiClient.get<ResponseDTO<RawClassData>>(`/classes/${classId}/data`, {
        signal,
      }),
    ]);

    const rawMembers = Array.isArray(resMembers.data) ? resMembers.data : [];
    const ownerId = resClass.data?.owner_user_id;

    return rawMembers.map((m) => ({
      userId: Number(m.user_id),
      displayName: m.user_display_name || "Thành viên",
      username: m.username || "",
      user_avatar_url: m.user_avatar_url,
      role:
        m.is_owner || (ownerId !== undefined && Number(m.user_id) === Number(ownerId))
          ? "OWNER"
          : (m.role as MemberRole) || "CLASS_MEMBER",
      joinedAt: m.joined_at || "",
      permissions: m.permissions || [],
    }));
  },

  getPendingRequests: async (
    classId: string,
    signal?: AbortSignal,
  ): Promise<Member[]> => {
    const res = await apiClient.get<ResponseDTO<RawPendingRequest[]>>(
      `/classes/${classId}/join-class-requests`,
      { signal },
    );
    const rawData = Array.isArray(res.data) ? res.data : [];
    return rawData
      .filter((p) => p.status === "PENDING")
      .map((p) => ({
        userId: Number(p.user_id),
        requestId: p.id,
        displayName: p.user_display_name || `Học sinh #${p.user_id}`,
        avatarUrl: p.user_avatar_url || "",
        username: `user_${p.user_id}`,
        role: "PENDING",
        joinedAt: p.created_at || "",
      }));
  },

  kickMember: async (classId: string, userId: number): Promise<ResponseDTO<unknown>> => {
    return apiClient.delete<ResponseDTO<unknown>>(
      `/classes/${classId}/members/${userId}`,
    );
  },

  approveRequest: async (
    classId: string | number,
    requestId: number,
  ): Promise<ResponseDTO<unknown>> => {
    return apiClient.patch<ResponseDTO<unknown>>(
      `/classes/${classId}/join-class-requests/${requestId}/approve`,
      {},
    );
  },

  rejectRequest: async (
    classId: string | number,
    requestId: number,
  ): Promise<ResponseDTO<unknown>> => {
    return apiClient.patch<ResponseDTO<unknown>>(
      `/classes/${classId}/join-class-requests/${requestId}/reject`,
      {},
    );
  },

  getClassRoleAndPermissionList: async (
    classId: string,
    signal?: AbortSignal,
  ): Promise<ClassRoleAndPermissionListResponse> => {
    const res = await apiClient.get<
      ResponseDTO<ClassRoleAndPermissionListResponse>
    >(`/classes/${classId}/authorities`, { signal });
    return res.data;
  },

  updateMemberAuthorities: async (
    classId: string,
    userId: number,
    role: MemberRole,
    permissions: PermissionCode[],
  ): Promise<ResponseDTO<unknown>> => {
    return apiClient.put<ResponseDTO<unknown>>(
      `/classes/${classId}/authorities/members/${userId}`,
      { role, permissions },
    );
  },
};
