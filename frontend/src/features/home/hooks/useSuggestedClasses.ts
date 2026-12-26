import { useState, useEffect, useCallback } from "react";
import { homeAPI } from "@features/home/api";
import type { ClassSuggestion } from "@features/home/types";

export const useSuggestedClasses = (limit: number = 10) => {
    const [suggestedClasses, setSuggestedClasses] = useState<ClassSuggestion[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const fetchSuggested = useCallback(async () => {
        try {
            setIsLoading(true);
            const res = await homeAPI.getSuggestedClasses(limit);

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
        const timer = setTimeout(() => {
            fetchSuggested();
        }, 0);

        return () => clearTimeout(timer);
    }, [fetchSuggested]);

    const removeSuggestedClass = useCallback((joined: ClassSuggestion) => {
        setSuggestedClasses((prev) => prev.filter((item) => item !== joined));
    }, []);

    return {
        suggestedClasses,
        isLoading,
        refreshSuggested: fetchSuggested,
        removeSuggestedClass,
    };
};
