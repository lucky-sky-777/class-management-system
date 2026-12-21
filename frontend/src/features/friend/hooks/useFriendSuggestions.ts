import { useState, useEffect, useCallback } from "react";
import { friendAPI } from "../api";
import type { FriendSuggestionDto, FriendshipStatusType } from "../types";
import { fetchQuery, invalidateQueries } from "@services/query-cache";

export const useFriendSuggestions = (classId?: number, limit: number = 20) => {
    const [suggestions, setSuggestions] = useState<FriendSuggestionDto[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchSuggestions = useCallback(async (force = false) => {
        setIsLoading(true);
        try {
            const key = `friends:suggestions:${classId ?? "all"}:${limit}`;
            const res = await fetchQuery(
                key,
                () => friendAPI.getSuggestions({ classId, limit }),
                { staleTime: 60_000, force },
            );
            setSuggestions(res.data || []);
        } catch (err) {
            console.error("Lỗi tải gợi ý kết bạn:", err);
            setSuggestions([]);
        } finally {
            setIsLoading(false);
        }
    }, [classId, limit]);

    useEffect(() => {
        fetchSuggestions(false);
    }, [fetchSuggestions]);

    const refreshSuggestions = useCallback(async () => {
        invalidateQueries(`friends:suggestions:${classId ?? "all"}:${limit}`);
        await fetchSuggestions(true);
    }, [classId, limit, fetchSuggestions]);

    const updateSuggestionStatus = useCallback((userId: number, status?: FriendshipStatusType) => {
        void status;
        setSuggestions((prev) => prev.filter((item) => item.user.id !== userId));
    }, []);

    const dismissSuggestion = useCallback((userId: number) => {
        setSuggestions((prev) => prev.filter((item) => item.user.id !== userId));
    }, []);

    return {
        suggestions,
        isLoading,
        refreshSuggestions,
        updateSuggestionStatus,
        dismissSuggestion,
    };
};
