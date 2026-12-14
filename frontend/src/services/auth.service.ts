import { apiClient, refreshAccessToken, setAccessToken } from "@/lib/api_client";
import type { AuthResponse } from "@/types/api.types";
import type {
  AuthUser,
  LoginPayload,
  LoginResponseData,
  RegisterAdminPayload,
} from "@/types/auth.types";

export const authService = {
  async login(payload: LoginPayload): Promise<LoginResponseData> {
    const { data } = await apiClient.post<AuthResponse<LoginResponseData>>(
      "/api/v1/auth/login",
      payload,
    );
    setAccessToken(data.data.accessToken);
    return data.data;
  },
  async currentUser(): Promise<AuthUser> {
    const { data } = await apiClient.get<AuthResponse<{ user: AuthUser }>>(
      "/api/v1/auth/me",
    );
    return data.data.user;
  },
  async registerAdmin(payload: RegisterAdminPayload): Promise<AuthUser> {
    const { data } = await apiClient.post<AuthResponse<{ user: AuthUser }>>(
      "/api/v1/auth/register",
      payload,
    );
    return data.data.user;
  },
  async restoreSession(): Promise<AuthUser> {
    await refreshAccessToken();
    return authService.currentUser();
  },
  async logout(): Promise<void> {
    try {
      await apiClient.post("/api/v1/auth/logout");
    } finally {
      setAccessToken(null);
    }
  },
};
