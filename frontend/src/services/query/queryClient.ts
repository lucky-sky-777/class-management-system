import { QueryClient } from "@tanstack/react-query";
import axios from "axios";
import { ApiError } from "@services/api-client";

const NON_RETRYABLE_STATUSES = new Set([400, 401, 403, 404, 409, 422]);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      gcTime: 10 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (failureCount >= 1) return false;
        if (axios.isCancel(error)) return false;
        if (error instanceof ApiError && NON_RETRYABLE_STATUSES.has(error.status)) {
          return false;
        }
        return true;
      },
    },
    mutations: {
      retry: 0,
    },
  },
});
