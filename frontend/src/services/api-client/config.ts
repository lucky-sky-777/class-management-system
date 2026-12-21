import type { CreateAxiosDefaults, AxiosRequestConfig } from "axios";

export const BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? "http://localhost:8080/api"
    : "https://api.iclass.website/api");

export const configAxios: CreateAxiosDefaults = {
  baseURL: BASE_URL,
  timeout: 30000,
};

export interface ApiClientOptions extends Omit<RequestInit, "headers" | "signal"> {
  headers?: Record<string, string>;
  params?: Record<string, unknown>;
  data?: unknown;
  timeout?: number;
  signal?: AbortSignal | null;
  axiosConfig?: Omit<
    AxiosRequestConfig,
    "url" | "method" | "data" | "headers" | "signal" | "params" | "timeout"
  >;
}
