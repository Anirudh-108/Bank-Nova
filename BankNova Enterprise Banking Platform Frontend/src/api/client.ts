import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { isMockAuthEnabled, isMockToken } from "@/lib/mockAuth";
import type { ApiResponse, AuthTokens } from "./types";

const ACCESS_KEY = "banknova_access_token";
const REFRESH_KEY = "banknova_refresh_token";

export const tokenStore = {
  getAccess: () => localStorage.getItem(ACCESS_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  set(tokens: AuthTokens) {
    localStorage.setItem(ACCESS_KEY, tokens.accessToken);
    localStorage.setItem(REFRESH_KEY, tokens.refreshToken);
  },
  clear() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

/** Empty string = Vite proxy to gateway; override with VITE_API_BASE_URL if needed. */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "",
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStore.getAccess();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

function refreshUrl() {
  const base = (api.defaults.baseURL || "").replace(/\/$/, "");
  return `${base}/api/v1/auth/refresh`;
}

function isAuthAnonymousPath(url?: string) {
  if (!url) return false;
  return (
    url.includes("/api/v1/auth/login") ||
    url.includes("/api/v1/auth/register") ||
    url.includes("/api/v1/auth/google") ||
    url.includes("/api/v1/auth/refresh")
  );
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = tokenStore.getRefresh();
  if (!refreshToken) return null;

  // Keep mock sessions alive; never call the real refresh endpoint for them.
  if (isMockAuthEnabled() && isMockToken(refreshToken)) {
    return tokenStore.getAccess();
  }

  try {
    const { data } = await axios.post<ApiResponse<AuthTokens>>(
      refreshUrl(),
      { refreshToken },
      { headers: { "Content-Type": "application/json" } },
    );
    if (data.success && data.data?.accessToken) {
      tokenStore.set(data.data);
      return data.data.accessToken;
    }
  } catch {
    tokenStore.clear();
  }
  return null;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiResponse<unknown>>) => {
    const original = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };
    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !isAuthAnonymousPath(original.url)
    ) {
      original._retry = true;
      refreshPromise ??= refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
      const newToken = await refreshPromise;
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      }
      window.dispatchEvent(new Event("banknova:session-expired"));
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error: unknown, fallback = "Request failed") {
  if (axios.isAxiosError(error)) {
    const body = error.response?.data as ApiResponse<unknown> | undefined;
    if (body?.message) return body.message;
    if (body?.error?.fieldErrors) {
      return Object.values(body.error.fieldErrors).join(", ");
    }
  }
  if (error instanceof Error) return error.message;
  return fallback;
}
