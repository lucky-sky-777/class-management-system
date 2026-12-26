import axios from "axios";
import type { AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { handler401, handler403 } from "@services/api-client/handlers";
import type { ApiResponse } from "@shared/utils/common";
import { storage } from "@shared/storages";
import { AUTH_STORAGE_KEY } from "@features/auth/types/keyStorage";
import { BASE_URL } from "@services/api-client/config";
import { isJwtExpiredOrExpiringSoon } from "@features/settings/systemSettings";

export type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };

export type RefreshOutcome = "refreshed" | "invalid" | "network_error";

const REFRESH_LOCK_NAME = "iclass_auth_refresh";
const PUBLIC_AUTH_PATHS = [
  "/auth/signin",
  "/auth/signup",
  "/auth/refresh",
  "/auth/google/",
  "/auth/mezon/",
];

export function isPublicAuthPath(url?: string): boolean {
  if (!url) return false;
  const path = url.replace(BASE_URL, "");
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return PUBLIC_AUTH_PATHS.some((prefix) =>
    prefix.endsWith("/")
      ? normalized.startsWith(prefix)
      : normalized === prefix || normalized.startsWith(`${prefix}?`),
  );
}

async function withRefreshLock<T>(fn: () => Promise<T>): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.locks?.request) {
    return navigator.locks.request(REFRESH_LOCK_NAME, fn);
  }
  return fn();
}

let refreshPromise: Promise<RefreshOutcome> | null = null;

async function performRefresh(sentAccessToken?: string | null): Promise<RefreshOutcome> {
  const initialRefreshToken = storage.get<string>(AUTH_STORAGE_KEY.REFRESH);
  if (!initialRefreshToken) {
    return "invalid";
  }

  return withRefreshLock(async () => {
    const latestRefreshToken = storage.get<string>(AUTH_STORAGE_KEY.REFRESH);
    const latestAccessToken = storage.get<string>(AUTH_STORAGE_KEY.TOKEN);

    if (!latestRefreshToken) {
      return "invalid";
    }

    // Another request or browser tab already rotated the tokens while waiting for the lock.
    const accessChanged = Boolean(
      sentAccessToken && latestAccessToken && latestAccessToken !== sentAccessToken,
    );
    const refreshChanged = latestRefreshToken !== initialRefreshToken;
    if (
      (accessChanged || refreshChanged) &&
      latestAccessToken &&
      !isJwtExpiredOrExpiringSoon(latestAccessToken, 5_000)
    ) {
      return "refreshed";
    }

    try {
      const response = await axios.post<
        ApiResponse<{ access_token: string; refresh_token?: string }>
      >(
        `${BASE_URL}/auth/refresh`,
        {},
        {
          headers: {
            "X-Refresh-Token": latestRefreshToken,
          },
        },
      );

      if (response.data?.success && response.data?.data?.access_token) {
        storage.set(AUTH_STORAGE_KEY.TOKEN, response.data.data.access_token);
        if (response.data.data.refresh_token) {
          storage.set(AUTH_STORAGE_KEY.REFRESH, response.data.data.refresh_token);
        }
        return "refreshed";
      }

      return "invalid";
    } catch (refreshError: unknown) {
      if (axios.isAxiosError(refreshError)) {
        const status = refreshError.response?.status;
        if (status === 400 || status === 401 || status === 403) {
          return "invalid";
        }
      }
      return "network_error";
    }
  });
}

export async function ensureFreshAccessToken(
  sentAccessToken?: string | null,
): Promise<RefreshOutcome> {
  if (!refreshPromise) {
    refreshPromise = performRefresh(sentAccessToken).finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

export const responseInterceptor = (
  response: AxiosResponse<ApiResponse<unknown>>,
): AxiosResponse => {
  // Some successful responses might contain code 401/403 in custom formats
  if (response.data?.code === 401) {
    handler401();
  }
  if (response.data?.code === 403) {
    handler403(response.data.message);
  }
  return response;
};

export const responseErrorInterceptor = async (error: unknown): Promise<unknown> => {
  if (!axios.isAxiosError(error)) {
    return Promise.reject(error);
  }
  if (axios.isCancel(error)) {
    return Promise.reject(error);
  }
  if (!error.response) {
    return Promise.reject(new Error("Network error: Unable to connect to the server"));
  }

  const originalRequest = error.config as RetryableRequestConfig | undefined;
  const data = error.response.data as Record<string, unknown> | undefined;

  if (error.response.status === 401 || (data && data.code == "401")) {
    if (isPublicAuthPath(originalRequest?.url)) {
      if (originalRequest?.url?.includes("/auth/refresh")) {
        handler401();
      }
      return Promise.reject(error);
    }

    if (originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      const sentAuthHeader = originalRequest.headers?.Authorization;
      const sentToken =
        typeof sentAuthHeader === "string" && sentAuthHeader.startsWith("Bearer ")
          ? sentAuthHeader.slice(7)
          : null;

      const outcome = await ensureFreshAccessToken(sentToken);
      if (outcome === "refreshed") {
        const nextToken = storage.get<string>(AUTH_STORAGE_KEY.TOKEN);
        if (originalRequest.headers && nextToken) {
          originalRequest.headers.Authorization = `Bearer ${nextToken}`;
        }
        return axios(originalRequest);
      }
      if (outcome === "invalid") {
        handler401();
      }
      return Promise.reject(error);
    }

    handler401();
    return Promise.reject(error);
  }

  if (error.response.status === 403 || (data && data.code == "403")) {
    handler403(error.response.data?.message as string | null);
  }

  return Promise.reject(error);
};
