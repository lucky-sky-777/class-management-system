import axios from "axios";
import type { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { handler401, handler403 } from "@services/api-client/handlers";
import type { ApiResponse } from "@shared/utils/common";
import { storage } from "@shared/storages";
import { AUTH_STORAGE_KEY } from "@features/auth/types/keyStorage";
import { BASE_URL } from "@services/api-client/config";

type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const AUTH_SKIP_REFRESH_PATHS = [
    "/auth/refresh",
    "/auth/signin",
    "/auth/signup",
    "/auth/signout",
    "/auth/forgot-password",
    "/auth/reset-password",
    "/exchange",
];

let isRefreshing = false;
let failedQueue: {
    resolve: (value: string) => void;
    reject: (reason?: unknown) => void;
}[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
    failedQueue.forEach((prom) => {
        if (error || !token) {
            prom.reject(error ?? new Error("Refresh failed"));
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
};

const shouldSkipRefresh = (url?: string): boolean => {
    if (!url) return false;
    return AUTH_SKIP_REFRESH_PATHS.some((path) => url.includes(path));
};

export const responseInterceptor = (
    response: AxiosResponse<unknown>,
): AxiosResponse => {
    const payload = response.data;
    if (
        payload &&
        typeof payload === "object" &&
        !(payload instanceof Blob) &&
        !(payload instanceof ArrayBuffer)
    ) {
        const apiBody = payload as Partial<ApiResponse<unknown>>;
        if (apiBody.code === 401) {
            handler401();
        }
        if (apiBody.code === 403) {
            handler403(apiBody.message);
        }
    }
    return response;
};

export const createResponseErrorInterceptor = (instance: AxiosInstance) => {
    return async (error: unknown): Promise<unknown> => {
        if (axios.isCancel(error)) {
            return Promise.reject(error);
        }
        if (!axios.isAxiosError(error)) {
            return Promise.reject(error);
        }
        if (!error.response) {
            return Promise.reject(
                new Error("Network error: Unable to connect to the server"),
            );
        }

        const originalRequest = error.config as RetryableRequestConfig | undefined;
        const data =
            error.response.data && typeof error.response.data === "object"
                ? (error.response.data as Record<string, unknown>)
                : undefined;

        const isUnauthorized =
            error.response.status === 401 || (data && Number(data.code) === 401);

        if (isUnauthorized) {
            if (shouldSkipRefresh(originalRequest?.url)) {
                if (!originalRequest?.url?.includes("/auth/signin")) {
                    handler401();
                }
                return Promise.reject(error);
            }

            if (originalRequest && !originalRequest._retry) {
                if (isRefreshing) {
                    return new Promise<string>((resolve, reject) => {
                        failedQueue.push({ resolve, reject });
                    }).then((token) => {
                        if (originalRequest.headers) {
                            originalRequest.headers.Authorization = `Bearer ${token}`;
                        }
                        return instance.request(originalRequest);
                    });
                }

                originalRequest._retry = true;
                isRefreshing = true;

                const refreshToken = storage.get<string>(AUTH_STORAGE_KEY.REFRESH);
                if (!refreshToken) {
                    isRefreshing = false;
                    handler401();
                    return Promise.reject(error);
                }

                try {
                    const response = await axios.post<
                        ApiResponse<{ access_token: string; refresh_token: string }>
                    >(
                        `${BASE_URL}/auth/refresh`,
                        {},
                        {
                            headers: {
                                "X-Refresh-Token": refreshToken,
                            },
                        },
                    );

                    if (response.data.success && response.data.data) {
                        const newAccessToken = response.data.data.access_token;
                        const newRefreshToken = response.data.data.refresh_token;

                        storage.set(AUTH_STORAGE_KEY.TOKEN, newAccessToken);
                        storage.set(AUTH_STORAGE_KEY.REFRESH, newRefreshToken);

                        processQueue(null, newAccessToken);

                        if (originalRequest.headers) {
                            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                        }
                        return instance.request(originalRequest);
                    }

                    processQueue(new Error("Refresh failed"));
                    handler401();
                    return Promise.reject(error);
                } catch (refreshError) {
                    processQueue(refreshError);
                    handler401();
                    return Promise.reject(refreshError);
                } finally {
                    isRefreshing = false;
                }
            }

            handler401();
            return Promise.reject(error);
        }

        if (error.response.status === 403 || (data && Number(data.code) === 403)) {
            handler403((data?.message as string | undefined) ?? null);
        }

        return Promise.reject(error);
    };
};

export const responseErrorInterceptor = createResponseErrorInterceptor(axios);
