import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { homeAPI } from "@features/home/api";
import type { ClassItems, ClassResponse, JoinClassResult } from "@features/home/types";
import { useAuth } from "@features/auth";
import { ClassPrivacy } from "@shared/domain/enums";
import { queryKeys } from "@services/query/queryKeys";

export const useHome = () => {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.id;

  const classesQuery = useQuery({
    queryKey: queryKeys.classes.list(userId),
    enabled: Boolean(isAuthenticated && userId),
    staleTime: 2 * 60 * 1000,
    queryFn: ({ signal }): Promise<ClassItems[]> => homeAPI.getClasses(signal),
  });

  const invalidateClasses = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.classes.all });
  }, [queryClient]);

  const createClass = useMutation({
    mutationFn: async (formData: {
      className: string;
      description: string;
      status: string;
    }) => {
      const payload: Omit<ClassResponse, "id"> = {
        name: formData.className.trim(),
        description: formData.description.trim(),
        privacy: formData.status as ClassPrivacy,
        owner_username: user?.username || "",
        avatar_url: "",
      };
      const res = await homeAPI.createClass(payload);
      if (!res.success) {
        throw new Error(res.message || "Tạo lớp thất bại");
      }
      return res;
    },
    onSuccess: invalidateClasses,
  });

  const joinClass = useMutation({
    mutationFn: async (code: string): Promise<JoinClassResult | undefined> => {
      const res = await homeAPI.joinClass(code.trim());
      if (!res.success) {
        throw new Error(res.message || "Không thể tham gia lớp học");
      }
      return res.data;
    },
    onSuccess: invalidateClasses,
  });

  const deleteClass = useMutation({
    mutationFn: async (classId: number) => {
      const res = await homeAPI.deleteClass(classId);
      if (!res.success) {
        throw new Error(res.message || "Không thể xóa lớp");
      }
      return res;
    },
    onSuccess: invalidateClasses,
  });

  const leaveClass = useMutation({
    mutationFn: async (classId: number) => {
      const res = await homeAPI.leaveClass(classId);
      if (!res.success) {
        throw new Error(res.message || "Không thể rời lớp");
      }
      return res;
    },
    onSuccess: invalidateClasses,
  });

  const updateClass = useMutation({
    mutationFn: async ({
      classId,
      updateData,
    }: {
      classId: number;
      updateData: Partial<ClassResponse>;
    }) => {
      const res = await homeAPI.updateClass(classId, updateData);
      if (!res.success) {
        throw new Error(res.message || "Cập nhật thất bại");
      }
      return res;
    },
    onSuccess: invalidateClasses,
  });

  const loadData = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: queryKeys.classes.list(userId),
    });
  }, [queryClient, userId]);

  return {
    classes: classesQuery.data ?? [],
    isLoading: Boolean(isAuthenticated && userId) && classesQuery.isLoading,
    isCreating: createClass.isPending,
    isJoining: joinClass.isPending,
    error: classesQuery.error instanceof Error ? classesQuery.error.message : null,
    refresh: loadData,
    createClassMutation: (formData: {
      className: string;
      description: string;
      status: string;
    }) => createClass.mutateAsync(formData),
    joinClassMutation: (code: string) => joinClass.mutateAsync(code),
    deleteClassMutation: (classId: number) => deleteClass.mutateAsync(classId),
    leaveClassMutation: (classId: number) => leaveClass.mutateAsync(classId),
    updateClassMutation: (classId: number, updateData: Partial<ClassResponse>) =>
      updateClass.mutateAsync({ classId, updateData }),
  };
};
