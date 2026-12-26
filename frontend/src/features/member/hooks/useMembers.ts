import { useState, useEffect, useCallback, useRef } from "react";
import { memberAPI } from "@features/member/api";
import { apiClient } from "@services/api-client";
import type { Member, ClassInfo, MemberRole } from "@features/member/types";
import { PermissionCode } from "@shared/domain/enums";
import { getSystemSettings } from "@features/settings/systemSettings";
import {
  STALE_TIMES,
  fetchWithCache,
  invalidateQueryCache,
  isAbortError,
  queryKeys,
} from "@/lib/queryCache";

export const useMembers = (
  classId: string,
  currentUserId?: number | string,
) => {
  const [members, setMembers] = useState<Member[]>([]);
  const [classInfo, setClassInfo] = useState<ClassInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const fetchVersion = useRef(0);
  const activeControllerRef = useRef<AbortController | null>(null);
  const [loadedFor, setLoadedFor] = useState("");
  const scope = JSON.stringify([classId, currentUserId]);

  const fetchData = useCallback(
    async (silent = false, forceRefresh = false) => {
      if (!classId) return;
      activeControllerRef.current?.abort();
      const controller = new AbortController();
      activeControllerRef.current = controller;
      const version = ++fetchVersion.current;

      try {
        if (!silent) setIsLoading(true);

        const [classesData, officialData] = await Promise.all([
          fetchWithCache(
            queryKeys.classes(),
            (signal) =>
              apiClient.get("/classes", { signal }) as Promise<{
                data?: ClassInfo[] | { data?: ClassInfo[] };
              }>,
            {
              staleTimeMs: STALE_TIMES.CLASSES,
              forceRefresh,
              signal: controller.signal,
            },
          ),
          fetchWithCache(
            queryKeys.classMembers(classId),
            (signal) => memberAPI.getMembers(classId, signal),
            {
              staleTimeMs: STALE_TIMES.CLASS_MEMBERS,
              forceRefresh,
              signal: controller.signal,
            },
          ),
        ]);

        const responseData = classesData?.data;
        const classes =
          (Array.isArray(responseData) ? responseData : responseData?.data) ||
          [];
        const foundClass = classes.find(
          (c) => String(c.id) === String(classId),
        );
        if (version !== fetchVersion.current || controller.signal.aborted) return;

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
            const pendingData = await memberAPI.getPendingRequests(
              classId,
              controller.signal,
            );
            allMembers = [...allMembers, ...pendingData];
          } catch (pendingError) {
            if (!isAbortError(pendingError)) {
              console.error("Lỗi khi tải danh sách chờ duyệt:", pendingError);
            }
          }
        }
        if (version !== fetchVersion.current || controller.signal.aborted) return;
        setClassInfo(foundClass ?? null);
        setMembers(allMembers);
        setLoadedFor(scope);
      } catch (error) {
        if (isAbortError(error) || version !== fetchVersion.current) return;
        setLoadedFor("");
        console.error("Lỗi tải dữ liệu trang thành viên:", error);
      } finally {
        if (version === fetchVersion.current && !controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [classId, currentUserId, scope],
  );

  useEffect(() => {
    const versionRef = fetchVersion;
    const timer = window.setTimeout(() => {
      void fetchData();
    }, 0);
    const refresh = () => {
      if (
        getSystemSettings().pausePollingWhenHidden &&
        document.visibilityState === "hidden"
      ) {
        return;
      }
      void fetchData(true, false);
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      versionRef.current++;
      activeControllerRef.current?.abort();
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [fetchData]);

  const handleRefresh = useCallback(
    async (silent?: boolean) => {
      invalidateQueryCache(queryKeys.classMembers(classId));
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

  const visibleMembers = loadedFor === scope ? members : [];
  const currentUser = visibleMembers.find(
    (m) => String(m.userId) === String(currentUserId),
  );

  return {
    classInfo: loadedFor === scope ? classInfo : null,
    members: visibleMembers,
    canManageMembers:
      currentUser?.role === "OWNER" ||
      currentUser?.role === "CLASS_ADMIN" ||
      currentUser?.permissions?.includes(PermissionCode.MANAGE_MEMBER) === true,
    isLoading,
    myRole: currentUser?.role || "CLASS_MEMBER",
    refresh: handleRefresh,
    updatePermissions,
  };
};
