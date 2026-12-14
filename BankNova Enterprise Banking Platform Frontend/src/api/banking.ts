import {
  isMockAuthEnabled,
  isMockToken,
  mockLoginFailure,
  mockLoginSuccess,
  mockMeSuccess,
  profileFromMockAccessToken,
  tryMockLogin,
} from "@/lib/mockAuth";
import { api, tokenStore } from "./client";
import type {
  Account,
  AiChatResponse,
  ApiResponse,
  AuthTokens,
  Loan,
  NotificationItem,
  Statement,
  Transfer,
  UserProfile,
} from "./types";

export const authApi = {
  async register(payload: {
    fullName: string;
    email: string;
    mobile: string;
    password: string;
  }) {
    const { data } = await api.post<
      ApiResponse<{ email: string; fullName: string }>
    >("/api/v1/auth/register", payload);
    return data;
  },

  async login(payload: { email: string; password: string }) {
    if (isMockAuthEnabled()) {
      const mock = tryMockLogin(payload.email, payload.password);
      if (!mock) {
        return mockLoginFailure(
          "Invalid mock credentials. Use demo@banknova.com / demo123 (or admin@banknova.com / demo123).",
        );
      }
      tokenStore.set(mock.tokens);
      return mockLoginSuccess(mock.tokens);
    }

    const { data } = await api.post<ApiResponse<AuthTokens>>(
      "/api/v1/auth/login",
      payload,
    );
    if (data.success && data.data?.accessToken && data.data?.refreshToken) {
      tokenStore.set(data.data);
    }
    return data;
  },

  async google(idToken: string) {
    if (isMockAuthEnabled()) {
      return mockLoginFailure(
        "Google sign-in is disabled while VITE_MOCK_AUTH=true. Use the demo email/password instead.",
      );
    }

    const { data } = await api.post<ApiResponse<AuthTokens>>(
      "/api/v1/auth/google",
      { idToken },
    );
    if (data.success && data.data?.accessToken && data.data?.refreshToken) {
      tokenStore.set(data.data);
    }
    return data;
  },

  async me() {
    if (isMockAuthEnabled()) {
      const access = tokenStore.getAccess();
      if (isMockToken(access)) {
        const profile = profileFromMockAccessToken(access);
        if (profile) return mockMeSuccess(profile);
      }
    }

    const { data } = await api.get<ApiResponse<UserProfile>>("/api/v1/auth/me");
    return data;
  },

  async logout() {
    if (isMockAuthEnabled() && isMockToken(tokenStore.getAccess())) {
      tokenStore.clear();
      return;
    }

    try {
      await api.post<ApiResponse<null>>("/api/v1/auth/logout");
    } finally {
      tokenStore.clear();
    }
  },
};

export const accountsApi = {
  list: async () => {
    const { data } = await api.get<ApiResponse<Account[]>>("/api/v1/accounts");
    return data;
  },
  open: async (accountType: "SAVINGS" | "CURRENT") => {
    const { data } = await api.post<ApiResponse<Account>>("/api/v1/accounts", {
      accountType,
    });
    return data;
  },
  deposit: async (accountNumber: string, amount: number) => {
    const { data } = await api.post<ApiResponse<Account>>(
      `/api/v1/accounts/${accountNumber}/deposit`,
      { amount },
    );
    return data;
  },
  close: async (accountNumber: string) => {
    const { data } = await api.post<ApiResponse<Account>>(
      `/api/v1/accounts/${accountNumber}/close`,
    );
    return data;
  },
};

export const transfersApi = {
  list: async () => {
    const { data } = await api.get<ApiResponse<Transfer[]>>(
      "/api/v1/transactions",
    );
    return data;
  },
  transfer: async (payload: {
    fromAccountNumber: string;
    toAccountNumber: string;
    amount: number;
  }) => {
    const { data } = await api.post<ApiResponse<Transfer>>(
      "/api/v1/transactions/transfer",
      payload,
    );
    return data;
  },
  get: async (transferId: string) => {
    const { data } = await api.get<ApiResponse<Transfer>>(
      `/api/v1/transactions/${transferId}`,
    );
    return data;
  },
};

export const statementsApi = {
  get: async (accountNumber: string, from: Date, to: Date) => {
    const { data } = await api.get<ApiResponse<Statement>>(
      "/api/v1/transactions/statements",
      {
        params: {
          accountNumber,
          from: from.toISOString(),
          to: to.toISOString(),
        },
      },
    );
    return data;
  },
};

export const notificationsApi = {
  list: async () => {
    const { data } = await api.get<ApiResponse<NotificationItem[]>>(
      "/api/v1/notifications",
    );
    return data;
  },
  markRead: async (id: number) => {
    const { data } = await api.post<ApiResponse<NotificationItem>>(
      `/api/v1/notifications/${id}/read`,
    );
    return data;
  },
};

export const loansApi = {
  list: async () => {
    const { data } = await api.get<ApiResponse<Loan[]>>("/api/v1/loans");
    return data;
  },
  get: async (loanId: string) => {
    const { data } = await api.get<ApiResponse<Loan>>(
      `/api/v1/loans/${loanId}`,
    );
    return data;
  },
  apply: async (payload: {
    amount: number;
    tenureMonths: number;
    purpose: string;
  }) => {
    const { data } = await api.post<ApiResponse<Loan>>(
      "/api/v1/loans",
      payload,
    );
    return data;
  },
  approve: async (loanId: string) => {
    const { data } = await api.post<ApiResponse<Loan>>(
      `/api/v1/loans/${loanId}/approve`,
    );
    return data;
  },
  reject: async (loanId: string) => {
    const { data } = await api.post<ApiResponse<Loan>>(
      `/api/v1/loans/${loanId}/reject`,
    );
    return data;
  },
};

export const aiApi = {
  chat: async (payload: { question: string; conversationId?: string }) => {
    const { data } = await api.post<ApiResponse<AiChatResponse>>(
      "/api/v1/ai/chat",
      payload,
      { timeout: 60000 },
    );
    return data;
  },
  reindex: async (force = false) => {
    const { data } = await api.post<
      ApiResponse<{ sourcesProcessed: number; chunksUpserted: number; message: string }>
    >(`/api/v1/ai/admin/reindex?force=${force}`);
    return data;
  },
};

export type AuditEvent = {
  id: number;
  eventType: string;
  actorUserId: number;
  resourceType: string;
  resourceId: string;
  payload: string;
  createdAt: string;
};

export const adminApi = {
  listUsers: async () => {
    const { data } = await api.get<ApiResponse<UserProfile[]>>(
      "/api/v1/auth/admin/users",
    );
    return data;
  },
  listAllAccounts: async () => {
    const { data } = await api.get<ApiResponse<Account[]>>(
      "/api/v1/accounts/admin/all",
    );
    return data;
  },
  listAllLoans: async () => {
    const { data } = await api.get<ApiResponse<Loan[]>>(
      "/api/v1/loans/admin/all",
    );
    return data;
  },
  audit: async () => {
    const { data } = await api.get<ApiResponse<AuditEvent[]>>("/api/v1/audit");
    return data;
  },
  freezeAccount: async (accountNumber: string) => {
    const { data } = await api.post<ApiResponse<Account>>(
      `/api/v1/accounts/${accountNumber}/freeze`,
    );
    return data;
  },
  unfreezeAccount: async (accountNumber: string) => {
    const { data } = await api.post<ApiResponse<Account>>(
      `/api/v1/accounts/${accountNumber}/unfreeze`,
    );
    return data;
  },
};
