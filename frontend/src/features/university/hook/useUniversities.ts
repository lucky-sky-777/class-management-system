import { useEffect, useState } from "react";
import { universityApi } from "@features/university/api/universityApi";

export const useUniversities = (keyword: string, enabled: boolean = true) => {
  const [universities, setUniversities] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setUniversities([]);
    setError(null);
    setIsLoading(false);

    if (!enabled || keyword.trim().length < 3) {
      return;
    }

    let active = true;

    const timeout = setTimeout(async () => {
      setIsLoading(true);

      try {
        const response = await universityApi.getUniversities({
          keyword: keyword.trim(),
          page: 1,
          perPage: 10,
        });

        if (!active) return;

        const names = response.data.map((item) => item.name);

        setUniversities([...new Set(names)]);
      } catch {
        if (active) {
          setError("Không thể tải danh sách trường");
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }, 500);

    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [keyword, enabled]);

  return {
    universities,
    isLoading,
    error,
  };
};
