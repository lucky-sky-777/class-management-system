import type { CreateAxiosDefaults, AxiosRequestConfig } from "axios";

//export const BASE_URL = "https://class-management-system-backend.fly.dev/api";
// export const BASE_URL = "https://api.iclass.website/api";
 export const BASE_URL = "http://localhost:8080/api";
// export const BASE_URL =
//   import.meta.env.VITE_API_URL ||
//   (import.meta.env.DEV
//     ? "http://localhost:8080/api"
//     : "https://api.iclass.website/api");

export const configAxios: CreateAxiosDefaults = {
  baseURL: BASE_URL,
  // headers: {
  //   "Content-Type": "application/json",
  // },
};

export interface ApiClientOptions extends Omit<
  RequestInit,
  "headers" | "signal"
> {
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
