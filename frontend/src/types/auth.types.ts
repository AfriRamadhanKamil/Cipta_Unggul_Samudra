export type UserRole = "SUPER_ADMIN" | "MANAGER" | "ADMIN";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponseData {
  user: AuthUser;
  accessToken: string;
}

export interface RegisterAdminPayload {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}
