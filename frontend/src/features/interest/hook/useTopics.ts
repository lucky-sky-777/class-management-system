import { useEffect, useState } from "react";
import { interestApi } from "@features/interest/api";
import type { Topic } from "@features/interest/types";

export const useTopics = (enabled = true) => {
    const [topics, setTopics] = useState<Topic[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!enabled) return;

        let active = true;

        const fetchTopics = async () => {
            setIsLoading(true);
            setError(null);

            try {
                const data = await interestApi.getTopics();

                if (active) setTopics(data);
            } catch {
                if (active) {
                    setError("Không thể tải danh sách lĩnh vực");
                }
            } finally {
                if (active) setIsLoading(false);
            }
        };

        fetchTopics();

        return () => {
            active = false;
        };
    }, [enabled]);

    return { topics, isLoading, error };
};