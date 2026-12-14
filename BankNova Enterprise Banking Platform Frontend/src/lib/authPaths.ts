import { tokenStore } from "@/api/client";
import type { UserProfile } from "@/api/types";

export function homePathFor(user: Pick<UserProfile, "role">): string {
  return user.role === "ADMIN" ? "/admin" : "/dashboard";
}

/** Persist tokens from OAuth2 redirect query params (?accessToken=&refreshToken=). */
export function captureOAuthTokensFromUrl(): boolean {
  const params = new URLSearchParams(window.location.search);
  const accessToken = params.get("accessToken");
  const refreshToken = params.get("refreshToken");
  if (!accessToken || !refreshToken) return false;

  tokenStore.set({
    accessToken,
    refreshToken,
    tokenType: params.get("tokenType") || "Bearer",
    expiresIn: Number(params.get("expiresIn") || 900),
  });

  params.delete("accessToken");
  params.delete("refreshToken");
  params.delete("tokenType");
  params.delete("expiresIn");
  const qs = params.toString();
  const clean =
    window.location.pathname + (qs ? `?${qs}` : "") + window.location.hash;
  window.history.replaceState({}, "", clean);
  return true;
}
