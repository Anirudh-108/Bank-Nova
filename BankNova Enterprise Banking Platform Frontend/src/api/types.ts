export type ApiErrorDetail = {
  code: string;
  status: number;
  fieldErrors?: Record<string, string>;
};

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data?: T | null;
  error?: ApiErrorDetail;
  timestamp: string;
  path: string;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
};

export type UserProfile = {
  userId: number;
  email: string;
  fullName: string;
  role: string;
};

export type Account = {
  accountNumber: string;
  userId: number;
  accountType: "SAVINGS" | "CURRENT";
  balance: number;
  status: "ACTIVE" | "FROZEN" | "CLOSED";
  createdAt: string;
};

export type Transfer = {
  transferId: string;
  fromAccountNumber: string;
  toAccountNumber: string;
  amount: number;
  currency: string;
  status: string;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
};

export type NotificationItem = {
  id: number;
  title: string;
  message: string;
  type: string;
  referenceId: string;
  read: boolean;
  createdAt: string;
};

export type Loan = {
  loanId: string;
  userId: number;
  amount: number;
  tenureMonths: number;
  interestRate: number;
  purpose: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export type StatementEntry = {
  transferId: string;
  direction: "DEBIT" | "CREDIT";
  counterpartyAccount: string;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
};

export type Statement = {
  accountNumber: string;
  from: string;
  to: string;
  totalDebited: number;
  totalCredited: number;
  entries: StatementEntry[];
};

export type AiCitation = {
  sourceId: string;
  title: string;
  excerpt: string;
};

export type AiChatResponse = {
  answer: string;
  conversationId: string;
  grounded: boolean;
  citations: AiCitation[];
};
