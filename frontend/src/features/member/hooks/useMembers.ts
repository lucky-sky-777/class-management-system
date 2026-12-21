import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { memberAPI } from "@features/member/api";
import { homeAPI } from "@features/home/api";
import type { Member, ClassInfo, MemberRole } from "@features/member/types";
import type { ClassItems } from "@features/home/types";
import { PermissionCode } from "@shared/domain/enums";
import { queryKeys } from "@services/query/queryKeys";

export const useMembers = (
  classId: string,
  currentUserId?: number | string,
) => {
  const queryClient = useQueryClient();

  // Reuse cached classes query shared with Header & Sidebar — zero duplicate GET /classes!
  const classesQuery = useQuery({
    queryKey: queryKeys.classes.list(currentUserId),
    enabled: Boolean(classId && currentUserId),
    staleTime: 2 * 60 * 1000,
    queryFn: ({ signal }): Promise<ClassItems[]> => homeAPI.getClasses(signal),
  });

  const membersQuery = useQuery({
    queryKey: queryKeys.classes.members(classId),
    enabled: Boolean(classId),
    staleTime: 60 * 1000,
    queryFn: ({ signal }): Promise<Member[]> =>
      memberAPI.getMembers(classId, signal),
  });

  const officialMembers = membersQuery.data ?? [];
  const currentUserRecord = officialMembers.find(
    (m) => String(m.userId) === String(currentUserId),
  );
  const isAdminOrOwner =
    currentUserRecord?.role === "OWNER" ||
    currentUserRecord?.role === "CLASS_ADMIN";

  // Dependent query: only fetch pending join requests if user has Owner/Admin role.
  const pendingQuery = useQuery({
    queryKey: queryKeys.classes.pendingRequests(classId),
    enabled: Boolean(classId && isAdminOrOwner),
    staleTime: 30 * 1000,
    queryFn: ({ signal }): Promise<Member[]> =>
      memberAPI.getPendingRequests(classId, signal),
  });

  const foundClass = classesQuery.data?.find(
    (c) => String(c.id) === String(classId),
  );
  const classInfo: ClassInfo | null = foundClass
    ? {
        id: foundClass.id,
        name: foundClass.name,
        code: foundClass.code,
        privacy: foundClass.privacy,
        type: foundClass.privacy,
      }
    : null;

  const members: Member[] =
    isAdminOrOwner && pendingQuery.data
      ? [...officialMembers, ...pendingQuery.data]
      : officialMembers;

  const handleRefresh = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.members(classId) }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.classes.pendingRequests(classId),
      }),
    ]);
  }, [queryClient, classId]);

  const updatePermissionsMutation = useMutation({
    mutationFn: ({
      userId,
      role,
      permissions,
    }: {
      userId: number;
      role: MemberRole;
      permissions: PermissionCode[];
    }) => memberAPI.updateMemberAuthorities(classId, userId, role, permissions),
    onSuccess: handleRefresh,
  });

  const updatePermissions = async (
    userId: number,
    role: MemberRole,
    permissions: PermissionCode[],
  ) => {
    await updatePermissionsMutation.mutateAsync({ userId, role, permissions });
    return true;
  };

  return {
    classInfo,
    members,
    isLoading: membersQuery.isLoading || (Boolean(currentUserId) && classesQuery.isLoading && !foundClass),
    myRole: currentUserRecord?.role || "CLASS_MEMBER",
    refresh: handleRefresh,
    updatePermissions,
  };
};
