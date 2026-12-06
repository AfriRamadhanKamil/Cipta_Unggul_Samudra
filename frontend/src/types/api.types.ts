export interface PaginatedMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
  meta?: PaginatedMeta;
}

export interface AuthResponse<T> {
  status: "success";
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success?: false;
  status?: "error";
  message: string;
  errors?: Array<{ path?: string; message: string }>;
}

export interface ListQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sort_by?: string;
  order?: "asc" | "desc";
}

export interface ListResult<T> {
  items: T[];
  meta: PaginatedMeta;
}
