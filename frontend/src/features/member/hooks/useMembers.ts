// src/features/member/hooks/useMembers.ts
import { useState, useEffect, useCallback, useRef } from "react";
import { memberAPI } from "@features/member/api";
import { apiClient } from "@services/api-client";
import type { Member, ClassInfo, MemberRole } from "@features/member/types";
import { PermissionCode } from "@shared/domain/enums";

export const useMembers = (
  classId: string,
  currentUserId?: number | string,
) => {
  const [members, setMembers] = useState<Member[]>([]);
  const [classInfo, setClassInfo] = useState<ClassInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const fetchVersion = useRef(0);
  const [loadedFor, setLoadedFor] = useState("");
  const scope = JSON.stringify([classId, currentUserId]);

  const fetchData = useCallback(
    async (silent = false) => {
      if (!classId) return;
      const version = ++fetchVersion.current;

      try {
        if (!silent) setIsLoading(true);

        // Bước 1: Gọi song song 2 API cơ bản lấy thông tin lớp và thành viên chính thức
        const [classesRes, officialData] = await Promise.all([
          apiClient.get("/classes") as Promise<{
            data?: ClassInfo[] | { data?: ClassInfo[] };
          }>,
          memberAPI.getMembers(classId),
        ]);

        // Xử lý thông tin lớp học (Class Info)
        const responseData = classesRes.data;
        const classes =
          (Array.isArray(responseData) ? responseData : responseData?.data) ||
          [];
        const foundClass = classes.find(
          (c) => String(c.id) === String(classId),
        );
        if (version !== fetchVersion.current) return;

        // Định danh vai trò của user hiện tại từ danh sách chính thức
        const currentUserInOfficial = officialData.find(
          (m) => String(m.userId) === String(currentUserId),
        );

        const canReview =
          currentUserInOfficial?.role === "OWNER" ||
          currentUserInOfficial?.role === "CLASS_ADMIN" ||
          currentUserInOfficial?.permissions?.includes(PermissionCode.MANAGE_MEMBER);

        let allMembers = [...officialData];

        if (canReview) {
          try {
            const pendingData = await memberAPI.getPendingRequests(classId);
            allMembers = [...allMembers, ...pendingData];
          } catch (pendingError) {
            console.error("Lỗi khi tải danh sách chờ duyệt:", pendingError);
          }
        }
        if (version !== fetchVersion.current) return;
        setClassInfo(foundClass ?? null);
        setMembers(allMembers);
        setLoadedFor(scope);
      } catch (error) {
        if (version !== fetchVersion.current) return;
        setLoadedFor("");
        console.error("Lỗi tải dữ liệu trang thành viên:", error);
      } finally {
        if (version === fetchVersion.current) setIsLoading(false);
      }
    },
    [classId, currentUserId, scope],
  );

  useEffect(() => {
    void fetchData();
    const refresh = () => void fetchData(true);
    window.addEventListener("focus", refresh);
    return () => {
      fetchVersion.current++;
      window.removeEventListener("focus", refresh);
    };
  }, [fetchData]);

  const handleRefresh = useCallback(
    async (silent?: boolean) => {
      // Khi chủ động click refresh từ nút bấm, ta cho phép đục thủng Tracker để lấy data mới
      await fetchData(silent);
    },
    [fetchData],
  );

    const updatePermissions = async (
    userId: number,
    role: MemberRole,
    permissions: PermissionCode[]
  ) => {
    try {
      await memberAPI.updateMemberAuthorities(classId, userId, role, permissions);
      // Gọi lại danh sách một cách im lặng (không hiện loading che màn hình)
      await handleRefresh(true); 
      return true;
    } catch (error) {
      console.error("Lỗi cập nhật phân quyền chi tiết:", error);
      throw error;
    }
  };

  const visibleMembers = loadedFor === scope ? members : [];
  const currentUser = visibleMembers.find(
    (m) => String(m.userId) === String(currentUserId),
  );

  return {
    classInfo: loadedFor === scope ? classInfo : null,
    members: visibleMembers,
    canManageMembers: currentUser?.role === "OWNER" || currentUser?.role === "CLASS_ADMIN" ||
      currentUser?.permissions?.includes(PermissionCode.MANAGE_MEMBER) === true,
    isLoading,
    myRole: currentUser?.role || "CLASS_MEMBER",
    refresh: handleRefresh, // Trả về hàm refresh an toàn đã được bọc lại
    updatePermissions,
  };
};
