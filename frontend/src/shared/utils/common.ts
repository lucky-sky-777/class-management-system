import type { FieldErrorDto } from "@services/api/types";

export type { FieldErrorDto };

export interface ApiResponse<T> {
  success: boolean;
  code: number;
  message: string;
  data: T;
  errors?: FieldErrorDto[];
  time: string;
}

export interface PageResponseDto<T> {
  content: T[];
  page: number;
  size: number;
  total_elements: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export type ID = number | string;
export type Timestamp = string;
