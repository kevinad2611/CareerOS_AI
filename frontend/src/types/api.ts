export interface ApiMeta {
  request_id: string;
  timestamp: string;
}

export interface ApiResponse<T> {
  data: T;
  meta: ApiMeta;
}

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    details: ApiErrorDetail[];
  };
  request_id: string;
}

export type UserClass =
  | "it_support"
  | "ot_engineer"
  | "data_analyst"
  | "engineer"
  | "it_manager";
