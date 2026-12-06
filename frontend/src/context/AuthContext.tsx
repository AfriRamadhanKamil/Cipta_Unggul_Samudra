"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import axios from "axios";
import { usePathname } from "next/navigation";
import { authService } from "@/services/auth.service";
import { getApiErrorMessage } from "@/lib/api_client";
import type { AuthUser, LoginPayload } from "@/types/auth.types";

interface AuthContextValue {
  user: AuthUser | null;
  isInitializing: boolean;
  initializationError: string | null;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
  initialize: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isInitializing, setIsInitializing] = useState(pathname !== "/admin/login");
  const [initializationError, setInitializationError] = useState<string | null>(null);

  const initialize = useCallback(async () => {
    setIsInitializing(true);
    setInitializationError(null);
    try {
      const currentUser = await authService.restoreSession();
      setUser(currentUser);
    } catch (reason: unknown) {
      setUser(null);
      if (axios.isAxiosError(reason) && reason.response?.status !== 401) {
        setInitializationError(getApiErrorMessage(reason));
      }
    } finally {
      setIsInitializing(false);
    }
  }, []);

  useEffect(() => {
    if (pathname === "/admin/login" || user) return;
    let active = true;
    authService
      .restoreSession()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setUser(null);
        if (axios.isAxiosError(reason) && reason.response?.status !== 401) {
          setInitializationError(getApiErrorMessage(reason));
        }
      })
      .finally(() => {
        if (active) setIsInitializing(false);
      });
    const handleExpired = () => setUser(null);
    window.addEventListener("auth:expired", handleExpired);
    return () => {
      active = false;
      window.removeEventListener("auth:expired", handleExpired);
    };
  }, [pathname, user]);

  const login = useCallback(async (payload: LoginPayload) => {
    const result = await authService.login(payload);
    setUser(result.user);
    setInitializationError(null);
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isInitializing, initializationError, login, logout, initialize }),
    [user, isInitializing, initializationError, login, logout, initialize],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  return context;
}
