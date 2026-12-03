import { useState, useEffect, useCallback } from "react";
import { friendAPI } from "../api";
import type { FriendSuggestionDto, FriendshipStatusType } from "../types";

export const useFriendSuggestions = (classId?: number, limit: number = 20) => {
    const [suggestions, setSuggestions] = useState<FriendSuggestionDto[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchSuggestions = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await friendAPI.getSuggestions({ classId, limit });
            setSuggestions(res.data || []);
        } catch (err) {
            console.error("Lỗi tải gợi ý kết bạn:", err);
            setSuggestions([]);
        } finally {
            setIsLoading(false);
        }
    }, [classId, limit]);

    useEffect(() => {
        fetchSuggestions();
    }, [fetchSuggestions]);

    const updateSuggestionStatus = useCallback((userId: number, _newStatus: FriendshipStatusType) => {
        setSuggestions((prev) => prev.filter((item) => item.user.id !== userId));
    }, []);

    const dismissSuggestion = useCallback((userId: number) => {
        setSuggestions((prev) => prev.filter((item) => item.user.id !== userId));
    }, []);

    return {
        suggestions,
        isLoading,
        refreshSuggestions: fetchSuggestions,
        updateSuggestionStatus,
        dismissSuggestion,
    };
};
