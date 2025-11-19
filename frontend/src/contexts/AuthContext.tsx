import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  ReactNode,
} from "react";
import { apiFetch } from "../lib/apiClient";
import type { LoginResponse, UserResponse } from "../types/api";

interface AuthContextValue {
  user: UserResponse | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const TOKEN_KEY = "onboarding_token";
const USER_KEY = "onboarding_user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState<UserResponse | null>(() => {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserResponse;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(true);
  const pendingRefresh = useRef<Promise<void> | null>(null);

  const persistSession = useCallback((newToken: string | null, newUser: UserResponse | null) => {
    if (newToken) {
      localStorage.setItem(TOKEN_KEY, newToken);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }

    if (newUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    persistSession(null, null);
  }, [persistSession]);

  const refreshProfile = useCallback(async () => {
    if (!token) {
      setIsLoading(false);
      setUser(null);
      persistSession(null, null);
      return;
    }

    if (pendingRefresh.current) {
      return pendingRefresh.current;
    }

    const refreshPromise = (async () => {
      try {
        const profile = await apiFetch<UserResponse>("/users/me", {
          token,
          onUnauthorized: logout,
        });
        setUser(profile);
        persistSession(token, profile);
      } catch (error) {
        console.error("Failed to refresh profile", error);
        logout();
      } finally {
        setIsLoading(false);
        pendingRefresh.current = null;
      }
    })();

    pendingRefresh.current = refreshPromise;
    return refreshPromise;
  }, [logout, persistSession, token]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await apiFetch<LoginResponse>("/auth/login", {
        method: "POST",
        body: { email, password },
      });
      setToken(response.token);
      setUser(response.user);
      persistSession(response.token, response.user);
    },
    [persistSession]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoading,
      login,
      logout,
      refreshProfile,
      isAdmin: (user?.role ?? "").toLowerCase() === "admin",
    }),
    [isLoading, login, logout, refreshProfile, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
