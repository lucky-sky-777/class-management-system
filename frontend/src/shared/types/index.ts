import type { FieldErrorDto, PageResponseDto } from "@shared/utils/common";

export interface ResponseDTO<T> {
  success: boolean;
  code: number;
  message: string;
  data: T;
  errors?: FieldErrorDto[];
  time: string;
}

export type { FieldErrorDto, PageResponseDto };
export * from "./ValueOf";
