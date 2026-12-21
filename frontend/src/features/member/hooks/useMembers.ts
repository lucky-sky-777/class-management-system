import { useState, useEffect, useCallback, useRef } from "react";
import { memberAPI } from "@features/member/api";
import { useClassStore } from "@app/store/useUIStore";
import { fetchQuery, invalidateQueries } from "@services/query-cache";
import type { Member, ClassInfo, MemberRole } from "@features/member/types";
import { PermissionCode } from "@shared/domain/enums";

export const useMembers = (
  classId: string,
  currentUserId?: number | string,
) => {
  const [members, setMembers] = useState<Member[]>([]);
  const [classInfo, setClassInfo] = useState<ClassInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const fetchTracker = useRef<string | null>(null);
  const storeClasses = useClassStore((s) => s.classes);

  const fetchData = useCallback(
    async (silent = false, force = false) => {
      if (!classId) return;

      try {
        if (!silent) setIsLoading(true);

        const officialData = await fetchQuery(
          `class-members:${classId}`,
          () => memberAPI.getMembers(classId),
          { staleTime: 30_000, force },
        );

        const cachedClass = useClassStore
          .getState()
          .classes.find((c) => String(c.id) === String(classId));
        if (cachedClass) {
          setClassInfo(cachedClass as unknown as ClassInfo);
        }

        const currentUserInOfficial = officialData.find(
          (m) => String(m.userId) === String(currentUserId),
        );

        const isAdminOrOwner =
          currentUserInOfficial?.role === "OWNER" ||
          currentUserInOfficial?.role === "CLASS_ADMIN";

        let allMembers = [...officialData];

        if (isAdminOrOwner) {
          try {
            const pendingData = await fetchQuery(
              `class-pending:${classId}`,
              () => memberAPI.getPendingRequests(classId),
              { staleTime: 15_000, force },
            );
            allMembers = [...allMembers, ...pendingData];
          } catch (pendingError) {
            console.error("Lỗi khi tải danh sách chờ duyệt:", pendingError);
          }
        }
        setMembers(allMembers);
      } catch (error) {
        console.error("Lỗi tải dữ liệu trang thành viên:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [classId, currentUserId],
  );

  useEffect(() => {
    const matched = storeClasses.find((c) => String(c.id) === String(classId));
    if (matched) {
      setClassInfo(matched as unknown as ClassInfo);
    }
  }, [storeClasses, classId]);

  useEffect(() => {
    const currentFetchKey = `${classId}-${currentUserId || "guest"}`;
    if (fetchTracker.current === currentFetchKey) return;
    fetchTracker.current = currentFetchKey;
    fetchData();
  }, [classId, currentUserId, fetchData]);

  const handleRefresh = useCallback(
    async (silent?: boolean) => {
      invalidateQueries([`class-members:${classId}`, `class-pending:${classId}`]);
      await fetchData(silent, true);
    },
    [classId, fetchData],
  );

  const updatePermissions = async (
    userId: number,
    role: MemberRole,
    permissions: PermissionCode[],
  ) => {
    try {
      await memberAPI.updateMemberAuthorities(classId, userId, role, permissions);
      await handleRefresh(true);
      return true;
    } catch (error) {
      console.error("Lỗi cập nhật phân quyền chi tiết:", error);
      throw error;
    }
  };

  const currentUser = members.find(
    (m) => String(m.userId) === String(currentUserId),
  );

  return {
    classInfo,
    members,
    isLoading,
    myRole: currentUser?.role || "CLASS_MEMBER",
    refresh: handleRefresh,
    updatePermissions,
  };
};
