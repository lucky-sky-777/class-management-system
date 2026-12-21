import axios from "axios";
import { configAxios } from "./config";
import { requestInterceptor, requestErrorInterceptor } from "./interceptors/request";
import {
  responseInterceptor,
  createResponseErrorInterceptor,
} from "./interceptors/response";

export const axiosInstance = axios.create(configAxios);

axiosInstance.interceptors.request.use(requestInterceptor, requestErrorInterceptor);

axiosInstance.interceptors.response.use(
  responseInterceptor,
  createResponseErrorInterceptor(axiosInstance),
);
