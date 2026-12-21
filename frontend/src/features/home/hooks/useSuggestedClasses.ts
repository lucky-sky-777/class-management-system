import { useState, useEffect, useCallback } from "react";
import { homeAPI } from "@features/home/api";
import type { ClassItems } from "@features/home/types";
import { fetchQuery, invalidateQueries } from "@services/query-cache";

export const useSuggestedClasses = (limit: number = 10) => {
    const [suggestedClasses, setSuggestedClasses] = useState<ClassItems[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const fetchSuggested = useCallback(async (force = false) => {
        try {
            setIsLoading(true);
            const res = await fetchQuery(
                `classes:suggestions:${limit}`,
                () => homeAPI.getSuggestedClasses(limit),
                { staleTime: 60_000, force },
            );

            if (res.success) {
                setSuggestedClasses(res.data || []);
            }
        } catch (err) {
            console.error("Lỗi lấy danh sách gợi ý lớp học:", err);
        } finally {
            setIsLoading(false);
        }
    }, [limit]);

    useEffect(() => {
        fetchSuggested(false);
    }, [fetchSuggested]);

    const refreshSuggested = useCallback(async () => {
        invalidateQueries(`classes:suggestions:${limit}`);
        await fetchSuggested(true);
    }, [limit, fetchSuggested]);

    const removeSuggestedClass = useCallback((classId: number) => {
        setSuggestedClasses((prev) => prev.filter((item) => item.id !== classId));
    }, []);

    return {
        suggestedClasses,
        isLoading,
        refreshSuggested,
        removeSuggestedClass,
    };
};
