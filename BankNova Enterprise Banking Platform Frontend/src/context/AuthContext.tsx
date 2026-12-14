import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { authApi } from "@/api/banking";
import { tokenStore } from "@/api/client";
import type { UserProfile } from "@/api/types";
import { captureOAuthTokensFromUrl } from "@/lib/authPaths";

type AuthContextValue = {
  user: UserProfile | null;
  loading: boolean;
  setUser: (user: UserProfile | null) => void;
  refreshProfile: () => Promise<UserProfile | null>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async (): Promise<UserProfile | null> => {
    if (!tokenStore.getAccess()) {
      setUser(null);
      return null;
    }
    const res = await authApi.me();
    if (res.success && res.data) {
      setUser(res.data);
      return res.data;
    }
    tokenStore.clear();
    setUser(null);
    return null;
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        captureOAuthTokensFromUrl();
        const profile = await refreshProfile();
        if (cancelled) return;
        if (!profile && !tokenStore.getAccess()) {
          setUser(null);
        }
      } catch {
        if (!cancelled) {
          tokenStore.clear();
          setUser(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshProfile]);

  useEffect(() => {
    const onExpired = () => {
      tokenStore.clear();
      setUser(null);
    };
    window.addEventListener("banknova:session-expired", onExpired);
    return () =>
      window.removeEventListener("banknova:session-expired", onExpired);
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, setUser, refreshProfile, logout }),
    [user, loading, refreshProfile, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
