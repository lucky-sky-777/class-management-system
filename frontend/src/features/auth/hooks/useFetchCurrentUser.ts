import { useCallback, useEffect, useState } from 'react';
import { authApi } from '@features/auth/api';
import { useAuthStore } from '@features/auth/hooks/useAuthStore';
import { AUTH_STORAGE_KEY } from '@features/auth/types/keyStorage';
import { storage } from '@shared/storages';
import { fetchQuery, invalidateQueries } from '@services/query-cache';
import type { User } from '@shared/domain/user';

interface UseFetchCurrentUserReturn {
    user: User | null;
    isLoading: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
}

const mapUserResponse = (data: {
    id: number | string;
    username: string;
    display_name?: string;
    avatar_url?: string;
    phone?: string;
    email?: string;
    joined_at?: string;
}): User => ({
    id: data.id,
    username: data.username,
    displayName: data.display_name,
    avatarUrl: data.avatar_url,
    phone: data.phone,
    email: data.email,
    joinedAt: data.joined_at,
});

/**
 * Imperative, deduplicated helper to fetch and store the current user.
 * Safe to call right after login/OAuth exchange without mounting an auto-fetch hook.
 */
export async function fetchAndStoreCurrentUser(force = false): Promise<User | null> {
    const token = storage.get<string>(AUTH_STORAGE_KEY.TOKEN);
    if (!token) {
        return null;
    }

    if (force) {
        invalidateQueries('auth:me');
    }

    const response = await fetchQuery('auth:me', () => authApi.getMe(), {
        staleTime: 60_000,
        force,
    });

    if (response.data) {
        const userData = mapUserResponse(response.data);
        useAuthStore.getState().setUser(userData);
        return userData;
    }

    return null;
}

/**
 * Hook để lấy thông tin user hiện tại từ API /auth/user
 * Chỉ gọi API khi tồn tại access token trong storage; deduplicate concurrent mounts.
 */
export const useFetchCurrentUser = (): UseFetchCurrentUserReturn => {
    const hasToken = Boolean(storage.get<string>(AUTH_STORAGE_KEY.TOKEN));
    const [isLoading, setIsLoading] = useState(hasToken);
    const [error, setError] = useState<Error | null>(null);
    const { user } = useAuthStore();

    const fetchUser = useCallback(async (force = true) => {
        if (!storage.get<string>(AUTH_STORAGE_KEY.TOKEN)) {
            setIsLoading(false);
            return;
        }
        try {
            setIsLoading(true);
            setError(null);
            await fetchAndStoreCurrentUser(force);
        } catch (err) {
            const normalized = err instanceof Error ? err : new Error('Failed to fetch user');
            setError(normalized);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!storage.get<string>(AUTH_STORAGE_KEY.TOKEN)) {
            return;
        }
        let active = true;
        fetchAndStoreCurrentUser(false)
            .catch((err) => {
                if (active) {
                    setError(err instanceof Error ? err : new Error('Failed to fetch user'));
                }
            })
            .finally(() => {
                if (active) {
                    setIsLoading(false);
                }
            });
        return () => {
            active = false;
        };
    }, []);

    return {
        user: user || null,
        isLoading,
        error,
        refetch: () => fetchUser(true),
    };
};
