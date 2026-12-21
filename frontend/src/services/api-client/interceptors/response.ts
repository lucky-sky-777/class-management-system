import axios from "axios";
import type { AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { axiosInstance } from "@services/api-client/core";
import { handler401, handler403 } from "@services/api-client/handlers";
import type { ApiResponse } from "@shared/utils/common";
import { storage } from "@shared/storages";
import { AUTH_STORAGE_KEY } from "@features/auth/types/keyStorage";
import { BASE_URL } from "@services/api-client/config";

type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const PUBLIC_AUTH_PATTERNS = [
  "/auth/refresh",
  "/auth/signin",
  "/auth/signup",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/exchange",
  "/callback",
];

function isPublicAuthRequest(url?: string): boolean {
  if (!url) return false;
  return PUBLIC_AUTH_PATTERNS.some((pattern) => url.includes(pattern));
}

function isEnvelopeObject(value: unknown): value is Partial<ApiResponse<unknown>> {
  return typeof value === "object" && value !== null && !(value instanceof Blob) && !(value instanceof ArrayBuffer);
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessTokenSingleFlight(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const refreshToken = storage.get<string>(AUTH_STORAGE_KEY.REFRESH);
    if (!refreshToken) {
      return null;
    }

    const response = await axios.post<
      ApiResponse<{ access_token: string; refresh_token: string }>
    >(
      `${BASE_URL}/auth/refresh`,
      {},
      {
        headers: {
          "X-Refresh-Token": refreshToken,
        },
        timeout: 15000,
      },
    );

    if (response.data?.success && response.data.data?.access_token) {
      const { access_token, refresh_token } = response.data.data;
      storage.set(AUTH_STORAGE_KEY.TOKEN, access_token);
      if (refresh_token) {
        storage.set(AUTH_STORAGE_KEY.REFRESH, refresh_token);
      }
      return access_token;
    }
    return null;
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

export const responseInterceptor = (response: AxiosResponse<unknown>): AxiosResponse => {
  if (isEnvelopeObject(response.data)) {
    if (response.data.code === 401 && !isPublicAuthRequest(response.config.url)) {
      handler401();
    } else if (response.data.code === 403) {
      handler403(typeof response.data.message === "string" ? response.data.message : undefined);
    }
  }
  return response;
};

export const responseErrorInterceptor = async (error: unknown): Promise<unknown> => {
  if (axios.isCancel(error)) {
    return Promise.reject(error);
  }
  if (!axios.isAxiosError(error)) {
    return Promise.reject(error);
  }
  if (!error.response) {
    return Promise.reject(error);
  }

  const originalRequest = error.config as RetryableRequestConfig | undefined;
  const data = isEnvelopeObject(error.response.data) ? error.response.data : undefined;
  const status = error.response.status;
  const envelopeCode = data?.code;

  if (status === 401 || envelopeCode === 401) {
    if (!originalRequest || isPublicAuthRequest(originalRequest.url)) {
      // Only clear session if refresh itself failed (never wipe tokens on wrong sign-in password).
      if (originalRequest?.url?.includes("/auth/refresh")) {
        handler401();
      }
      return Promise.reject(error);
    }

    if (originalRequest._retry) {
      handler401();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const newAccessToken = await refreshAccessTokenSingleFlight();
      if (!newAccessToken) {
        handler401();
        return Promise.reject(error);
      }

      if (originalRequest.headers) {
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      }
      return axiosInstance(originalRequest);
    } catch (refreshError) {
      handler401();
      return Promise.reject(refreshError);
    }
  }

  if (status === 403 || envelopeCode === 403) {
    handler403(typeof data?.message === "string" ? data.message : null);
  }

  return Promise.reject(error);
};
