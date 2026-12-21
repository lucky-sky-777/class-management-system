import { useState, useEffect, useCallback } from "react";
import { activityAPI } from "@features/activity/api";
import type { ActivitySummary } from "@features/activity/types";
import type { ID } from "@shared/utils/common";

export const useSummary = (classId: ID) => {
  const [summaries, setSummaries] = useState<ActivitySummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSummaries = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await activityAPI.getSummaries(classId);
      setSummaries(data);
    } catch (err) {
      setError("Không thể tải dữ liệu thống kê.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [classId]);

  useEffect(() => {
    if (!classId) return;
    let active = true;
    activityAPI
      .getSummaries(classId)
      .then((data) => {
        if (active) {
          setSummaries(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError("Không thể tải dữ liệu thống kê.");
        }
        console.error(err);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [classId]);

  return { summaries, isLoading, error, refresh: fetchSummaries };
};
