import type { AuthTokens, UserProfile } from "@/api/types";

const ACCESS_PREFIX = "mock-access.";
const REFRESH_PREFIX = "mock-refresh.";

export type MockUser = {
  email: string;
  password: string;
  profile: UserProfile;
};

/** Dev-only accounts used when VITE_MOCK_AUTH=true. */
export const MOCK_USERS: MockUser[] = [
  {
    email: "demo@banknova.com",
    password: "demo123",
    profile: {
      userId: 1,
      email: "demo@banknova.com",
      fullName: "Demo Customer",
      role: "CUSTOMER",
    },
  },
  {
    email: "admin@banknova.com",
    password: "demo123",
    profile: {
      userId: 2,
      email: "admin@banknova.com",
      fullName: "Demo Admin",
      role: "ADMIN",
    },
  },
];

export function isMockAuthEnabled(): boolean {
  return import.meta.env.VITE_MOCK_AUTH === "true";
}

export function isMockToken(token: string | null | undefined): boolean {
  if (!token) return false;
  return token.startsWith(ACCESS_PREFIX) || token.startsWith(REFRESH_PREFIX);
}

export function buildMockTokens(email: string): AuthTokens {
  return {
    accessToken: `${ACCESS_PREFIX}${email}`,
    refreshToken: `${REFRESH_PREFIX}${email}`,
    tokenType: "Bearer",
    expiresIn: 86_400,
  };
}

export function profileFromMockAccessToken(
  accessToken: string | null | undefined,
): UserProfile | null {
  if (!accessToken?.startsWith(ACCESS_PREFIX)) return null;
  const email = accessToken.slice(ACCESS_PREFIX.length).toLowerCase();
  return (
    MOCK_USERS.find((u) => u.email.toLowerCase() === email)?.profile ?? null
  );
}

export function tryMockLogin(
  email: string,
  password: string,
): { tokens: AuthTokens; profile: UserProfile } | null {
  const match = MOCK_USERS.find(
    (u) =>
      u.email.toLowerCase() === email.trim().toLowerCase() &&
      u.password === password,
  );
  if (!match) return null;
  return { tokens: buildMockTokens(match.email), profile: match.profile };
}

function mockApiMeta(path: string) {
  return {
    timestamp: new Date().toISOString(),
    path,
  };
}

export function mockLoginSuccess(tokens: AuthTokens) {
  return {
    success: true as const,
    message: "Login successful (mock)",
    data: tokens,
    ...mockApiMeta("/api/v1/auth/login"),
  };
}

export function mockLoginFailure(message: string) {
  return {
    success: false as const,
    message,
    data: null,
    ...mockApiMeta("/api/v1/auth/login"),
  };
}

export function mockMeSuccess(profile: UserProfile) {
  return {
    success: true as const,
    message: "OK",
    data: profile,
    ...mockApiMeta("/api/v1/auth/me"),
  };
}
