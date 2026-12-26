import { useCallback, useEffect, useState } from "react";
import { authApi } from "@features/auth/api";
import { useAuthStore } from "@features/auth/hooks/useAuthStore";
import { AUTH_STORAGE_KEY } from "@features/auth/types/keyStorage";
import { storage } from "@shared/storages";
import type { User } from "@shared/domain/user";

interface UseFetchCurrentUserReturn {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

/**
 * Hook để lấy thông tin user hiện tại từ API /auth/user.
 * Bỏ qua gọi mạng nếu chưa có access/refresh token trong bộ nhớ.
 */
export const useFetchCurrentUser = (): UseFetchCurrentUserReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const { user, setUser } = useAuthStore();

  const fetchUser = useCallback(async () => {
    const hasToken =
      typeof window !== "undefined" &&
      (Boolean(storage.get<string>(AUTH_STORAGE_KEY.TOKEN)) ||
        Boolean(storage.get<string>(AUTH_STORAGE_KEY.REFRESH)));

    if (!hasToken) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const response = await authApi.getMe();

      if (response.data) {
        const userData: User = {
          id: response.data.id,
          username: response.data.username,
          displayName: response.data.display_name,
          avatarUrl: response.data.avatar_url,
          phone: response.data.phone,
          email: response.data.email,
          joinedAt: response.data.joined_at,
        };
        setUser(userData);
      }
    } catch (err) {
      const fetchError = err instanceof Error ? err : new Error("Failed to fetch user");
      setError(fetchError);
      console.error("Error fetching current user:", fetchError);
    } finally {
      setIsLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchUser();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [fetchUser]);

  return {
    user: user || null,
    isLoading,
    error,
    refetch: fetchUser,
  };
};
