import { useEffect, useState } from "react";
import { universityApi } from "@features/university/api";

export const useUniversities = (keyword: string, enabled: boolean = true) => {
  const [universities, setUniversities] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const trimmed = keyword.trim();
  const shouldFetch = enabled && trimmed.length >= 3;

  useEffect(() => {
    if (!shouldFetch) {
      return;
    }

    let active = true;

    const timeout = window.setTimeout(async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await universityApi.getUniversities({
          keyword: trimmed,
          page: 1,
          perPage: 10,
        });

        if (!active) return;

        const names = response.data.map((item) => item.name);
        setUniversities([...new Set(names)]);
      } catch {
        if (active) {
          setError("Không thể tải danh sách trường");
          setUniversities([]);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }, 500);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [trimmed, shouldFetch]);

  return {
    universities: shouldFetch ? universities : [],
    isLoading: shouldFetch ? isLoading : false,
    error: shouldFetch ? error : null,
  };
};
