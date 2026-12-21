import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { homeAPI } from "@features/home/api";
import type { ClassItems } from "@features/home/types";
import { queryKeys } from "@services/query/queryKeys";

export const useSuggestedClasses = (limit = 10) => {
  const queryClient = useQueryClient();
  const key = queryKeys.classes.suggestions(limit);

  const query = useQuery({
    queryKey: key,
    staleTime: 5 * 60 * 1000,
    queryFn: async ({ signal }): Promise<ClassItems[]> => {
      const res = await homeAPI.getSuggestedClasses(limit, signal);
      return res.data || [];
    },
  });

  const refreshSuggested = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: key });
  }, [queryClient, key]);

  const removeSuggestedClass = useCallback(
    (classId: number) => {
      queryClient.setQueryData<ClassItems[]>(key, (prev) =>
        prev ? prev.filter((item) => item.id !== classId) : [],
      );
    },
    [queryClient, key],
  );

  return {
    suggestedClasses: query.data ?? [],
    isLoading: query.isLoading,
    refreshSuggested,
    removeSuggestedClass,
  };
};
