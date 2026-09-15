import { api, tokenStore } from "./client";
import type {
  Account,
  AiChatResponse,
  ApiResponse,
  AuthTokens,
  Loan,
  NotificationItem,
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
    const { data } = await api.get<ApiResponse<UserProfile>>("/api/v1/auth/me");
    return data;
  },

  async logout() {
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
