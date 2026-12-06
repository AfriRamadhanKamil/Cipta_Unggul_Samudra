import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import type { ApiErrorResponse, AuthResponse } from "@/types/api.types";

declare module "axios" {
  interface InternalAxiosRequestConfig {
    _retry?: boolean;
  }
}

let accessToken: string | null = null;
let refreshPromise: Promise<string> | null = null;

export const apiClient = axios.create({
  baseURL: "",
  withCredentials: true,
  timeout: 15_000,
});

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = apiClient
      .post<AuthResponse<{ accessToken: string }>>("/api/v1/auth/refresh")
      .then(({ data }) => {
        setAccessToken(data.data.accessToken);
        return data.data.accessToken;
      })
      .catch((error: unknown) => {
        setAccessToken(null);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("auth:expired"));
        }
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (accessToken) {
    config.headers.set("Authorization", `Bearer ${accessToken}`);
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    const request = error.config;
    const requestUrl = request?.url ?? "";
    const isLoginOrRefresh =
      /\/api\/v1\/auth\/(?:login|refresh)(?:[?#]|$)/.test(requestUrl);

    if (error.response?.status !== 401 || !request || request._retry || isLoginOrRefresh) {
      return Promise.reject(error);
    }

    request._retry = true;
    try {
      const token = await refreshAccessToken();
      request.headers.set("Authorization", `Bearer ${token}`);
      return apiClient(request);
    } catch {
      return Promise.reject(error);
    }
  },
);

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  return error instanceof Error ? error.message : "Terjadi kesalahan yang tidak diketahui.";
}
