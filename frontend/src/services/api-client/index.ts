import axios from "axios";
import type { AxiosRequestConfig } from "axios";
import { axiosInstance } from "./core";
import type { ApiClientOptions } from "./config";
import type { FieldErrorDto } from "@shared/utils/common";

export class ApiError extends Error {
  status: number;
  code?: number;
  errors?: FieldErrorDto[];

  constructor(
    message: string,
    status: number,
    code?: number,
    errors?: FieldErrorDto[],
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.errors = errors;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

async function runRequest<T>(
  method: "get" | "post" | "put" | "patch" | "delete",
  endpoint: string,
  body?: unknown,
  options: ApiClientOptions = {},
): Promise<T> {
  const { headers = {}, params, timeout, signal, axiosConfig = {} } = options;
  const currentHeaders: Record<string, string | undefined> = { ...headers };

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  if (isFormData) {
    delete currentHeaders["Content-Type"];
    delete currentHeaders["content-type"];
  } else if (body !== undefined && !currentHeaders["Content-Type"]) {
    currentHeaders["Content-Type"] = "application/json";
  }

  try {
    const config: AxiosRequestConfig = {
      url: endpoint,
      method,
      headers: currentHeaders,
      params,
      timeout,
      ...(signal ? { signal } : {}),
      ...axiosConfig,
    };
    if (body !== undefined) {
      config.data = body;
    }

    const response = await axiosInstance.request<T>(config);
    return response.data;
  } catch (error) {
    if (axios.isCancel(error)) {
      throw error;
    }
    if (axios.isAxiosError(error)) {
      if (error.response) {
        const data = error.response.data as
          | { message?: string; code?: number; errors?: FieldErrorDto[] }
          | undefined;
        const status = error.response.status;
        const message =
          (typeof data?.message === "string" && data.message) ||
          error.response.statusText ||
          `API Error: ${status}`;
        throw new ApiError(message, status, data?.code, data?.errors);
      }
      if (error.request) {
        throw new ApiError("Không thể kết nối tới máy chủ", 0);
      }
      throw new ApiError(error.message, 0);
    }
    throw error;
  }
}

export const apiClient = {
  setHeader(key: string, value: string) {
    axiosInstance.defaults.headers.common[key] = value;
  },

  async get<T>(endpoint: string, options: ApiClientOptions = {}): Promise<T> {
    return runRequest<T>("get", endpoint, undefined, options);
  },

  async post<T>(
    endpoint: string,
    body: unknown,
    options: ApiClientOptions = {},
  ): Promise<T> {
    return runRequest<T>("post", endpoint, body, options);
  },

  async patch<T>(
    endpoint: string,
    body: unknown,
    options: ApiClientOptions = {},
  ): Promise<T> {
    return runRequest<T>("patch", endpoint, body, options);
  },

  async put<T>(
    endpoint: string,
    body: unknown,
    options: ApiClientOptions = {},
  ): Promise<T> {
    return runRequest<T>("put", endpoint, body, options);
  },

  async delete<T>(endpoint: string, options: ApiClientOptions = {}): Promise<T> {
    return runRequest<T>("delete", endpoint, options.data, options);
  },
};

export { BASE_URL } from "./config";
export type { ApiClientOptions };
