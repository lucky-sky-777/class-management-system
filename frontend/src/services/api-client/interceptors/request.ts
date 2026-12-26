import type { InternalAxiosRequestConfig } from "axios";
import { storage } from "@shared/storages";
import { AUTH_STORAGE_KEY } from "@features/auth/types/keyStorage";
import { isJwtExpiredOrExpiringSoon } from "@features/settings/systemSettings";
import { handler401 } from "@services/api-client/handlers";
import {
  ensureFreshAccessToken,
  isPublicAuthPath,
  type RetryableRequestConfig,
} from "./response";

export const requestInterceptor = async (
  config: InternalAxiosRequestConfig,
): Promise<InternalAxiosRequestConfig> => {
  const retryConfig = config as RetryableRequestConfig;
  const authPublic = isPublicAuthPath(config.url);

  if (!authPublic && !retryConfig._retry) {
    const currentAccess = storage.get<string>(AUTH_STORAGE_KEY.TOKEN);
    const currentRefresh = storage.get<string>(AUTH_STORAGE_KEY.REFRESH);

    if (
      currentRefresh &&
      (!currentAccess || isJwtExpiredOrExpiringSoon(currentAccess, 30_000))
    ) {
      const outcome = await ensureFreshAccessToken(currentAccess);
      if (outcome === "invalid") {
        handler401();
        throw new Error("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.");
      }
    }
  }

  const token = storage.get<string>(AUTH_STORAGE_KEY.TOKEN);
  if (!authPublic && token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

export const requestErrorInterceptor = (error: unknown): Promise<never> => {
  return Promise.reject(error);
};
