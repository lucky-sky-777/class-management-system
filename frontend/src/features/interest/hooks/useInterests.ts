import { useEffect, useState } from "react";
import { interestApi } from "@features/interest/api";

import type { InterestResponse, UpdateInterestRequest } from "../types";

export const useInterests = (userId?: number) => {
  const [interests, setInterests] = useState<InterestResponse | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (userId == null) return;

    let active = true;

    const fetchInterests = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await interestApi.getUserInterests(userId);

        if (active) setInterests(data);
      } catch {
        if (active) {
          setError("Không thể tải lĩnh vực quan tâm");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    fetchInterests();

    return () => {
      active = false;
    };
  }, [userId]);

  const updateInterests = async (request: UpdateInterestRequest) => {
    if (userId == null) return false;

    setIsUpdating(true);
    setError(null);

    try {
      const data = await interestApi.updateUserInterests(userId, request);

      setInterests(data);
      return true;
    } catch {
      setError("Không thể cập nhật lĩnh vực quan tâm");
      return false;
    } finally {
      setIsUpdating(false);
    }
  };

  return {
    interests,
    isLoading,
    isUpdating,
    error,
    updateInterests,
  };
};
