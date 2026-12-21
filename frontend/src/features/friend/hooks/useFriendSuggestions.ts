import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@services/query/queryKeys";
import { friendAPI } from "../api";
import type { FriendSuggestionDto, FriendshipStatusType } from "../types";

export const useFriendSuggestions = (classId?: number, limit: number = 20) => {
  const queryClient = useQueryClient();
  const queryKey = queryKeys.friends.suggestions(classId, limit);

  const query = useQuery({
    queryKey,
    staleTime: 60 * 1000,
    queryFn: async () => {
      const res = await friendAPI.getSuggestions({ classId, limit });
      return res.data || [];
    },
  });

  const refreshSuggestions = useCallback(() => {
    return queryClient.invalidateQueries({ queryKey });
  }, [queryClient, queryKey]);

  const updateSuggestionStatus = useCallback(
    (userId: number, _newStatus?: FriendshipStatusType) => {
      void _newStatus;
      queryClient.setQueryData<FriendSuggestionDto[]>(queryKey, (prev = []) =>
        prev.filter((item) => item.user.id !== userId),
      );
    },
    [queryClient, queryKey],
  );

  const dismissSuggestion = useCallback(
    (userId: number) => {
      queryClient.setQueryData<FriendSuggestionDto[]>(queryKey, (prev = []) =>
        prev.filter((item) => item.user.id !== userId),
      );
    },
    [queryClient, queryKey],
  );

  return {
    suggestions: query.data ?? [],
    isLoading: query.isLoading,
    refreshSuggestions,
    updateSuggestionStatus,
    dismissSuggestion,
  };
};
