/**
 * API Endpoints Configuration
 * Centralized location for all API endpoint paths
 */

export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh',
    ME: '/api/auth/me',
    GOOGLE: '/api/auth/google',
  },

  // Dashboard
  DASHBOARD: {
    OVERVIEW: '/api/dashboard',
    UNIFIED_OVERVIEW: '/api/dashboard/unified-overview',
    BANK_STATEMENT: '/api/dashboard/bank-statement',
    STATS: '/api/dashboard/stats',
  },

  // Documents
  DOCUMENTS: {
    LIST: '/api/documents',
    UPLOAD: '/api/documents/upload',
    DETAILS: (id: string) => `/api/documents/${id}`,
    DELETE: (id: string) => `/api/documents/${id}`,
    INSIGHTS: (id: string) => `/api/documents/${id}/insights`,
    METADATA: (id: string) => `/api/documents/${id}/metadata`,
    PREVIEW: (id: string) => `/api/documents/${id}/preview`,
    DOWNLOAD: (id: string) => `/api/documents/${id}/download`,
  },

  // Chat & AI
  CHAT: {
    MESSAGE: '/api/chat/message',
    CONVERSATIONS: '/api/chat/conversations',
    CONVERSATION: (id: string) => `/api/chat/conversations/${id}`,
    DELETE_CONVERSATION: (id: string) => `/api/chat/conversations/${id}`,
    HISTORY: '/api/chat/history',
  },

  // Analysis
  ANALYSIS: {
    INSIGHTS: '/api/analysis/insights',
    TRENDS: '/api/analysis/trends',
    PREDICTIONS: '/api/analysis/predictions',
  },

  // Health Check
  HEALTH: '/api/health',
} as const;

/**
 * Build URL with query parameters
 * @param endpoint - Base endpoint
 * @param params - Query parameters object
 */
export const buildUrlWithParams = (
  endpoint: string,
  params?: Record<string, string | number | boolean>
): string => {
  if (!params) return endpoint;

  const queryString = Object.entries(params)
    .filter(([_, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');

  return queryString ? `${endpoint}?${queryString}` : endpoint;
};

