import { useCallback, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@features/auth/api";
import { useAuthStore } from "@features/auth/hooks/useAuthStore";
import { AUTH_STORAGE_KEY } from "@features/auth/types/keyStorage";
import { storage } from "@shared/storages";
import { queryKeys } from "@services/query/queryKeys";
import type { User } from "@shared/domain/user";

interface UseFetchCurrentUserReturn {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<User | null>;
}

function hasStoredSession(): boolean {
  return Boolean(
    storage.get<string>(AUTH_STORAGE_KEY.TOKEN) ||
      storage.get<string>(AUTH_STORAGE_KEY.REFRESH),
  );
}

export const useFetchCurrentUser = (): UseFetchCurrentUserReturn => {
  const queryClient = useQueryClient();
  const { user, setUser } = useAuthStore();
  const shouldFetch = hasStoredSession();

  const query = useQuery({
    queryKey: queryKeys.auth.me(),
    enabled: shouldFetch,
    staleTime: 5 * 60 * 1000,
    queryFn: async ({ signal }): Promise<User | null> => {
      const response = await authApi.getMe(signal);
      if (!response.data) return null;
      return {
        id: response.data.id,
        username: response.data.username,
        displayName: response.data.display_name,
        avatarUrl: response.data.avatar_url,
        phone: response.data.phone,
        email: response.data.email,
        joinedAt: response.data.joined_at,
      };
    },
  });

  useEffect(() => {
    if (query.data) {
      setUser(query.data);
    }
  }, [query.data, setUser]);

  const refetch = useCallback(async (): Promise<User | null> => {
    if (!hasStoredSession()) {
      return null;
    }
    const result = await queryClient.fetchQuery({
      queryKey: queryKeys.auth.me(),
      staleTime: 0,
      queryFn: async ({ signal }): Promise<User | null> => {
        const response = await authApi.getMe(signal);
        if (!response.data) return null;
        return {
          id: response.data.id,
          username: response.data.username,
          displayName: response.data.display_name,
          avatarUrl: response.data.avatar_url,
          phone: response.data.phone,
          email: response.data.email,
          joinedAt: response.data.joined_at,
        };
      },
    });
    if (result) {
      setUser(result);
    }
    return result;
  }, [queryClient, setUser]);

  return {
    user: user || null,
    isLoading: shouldFetch && query.isLoading,
    error: query.error instanceof Error ? query.error : null,
    refetch,
  };
};
