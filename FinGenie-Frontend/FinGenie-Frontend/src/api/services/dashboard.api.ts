/**
 * Dashboard API Service
 * Handles all dashboard and financial data API calls
 */

import axiosInstance from '../axiosInstance';
import { API_ENDPOINTS } from '../endpoints';

export interface UnifiedOverviewData {
  hasAllDocuments: boolean;
  data: {
    bankStatements: {
      totalBalance: number;
      totalCredits: number;
      totalDebits: number;
      monthlyExpenses: number;
      monthlyIncome: number;
      transactionCount: number;
      topCategories: Array<{
        name: string;
        amount: number;
        percentage: number;
      }>;
    };
    insurance: {
      totalCoverage: number;
      totalPremiums: number;
      policyCount: number;
      coverageGaps: Array<{ type: string; gap: number }>;
      upcomingRenewals: number;
    };
    portfolio: {
      totalValue: number;
      totalGainLoss: number;
      gainLossPercentage: number;
      topHoldings: Array<{ symbol: string; value: number; percentage: number }>;
      diversificationScore: number;
    };
    loans: {
      totalDebt: number;
      monthlyEMI: number;
      loanCount: number;
      debtToIncomeRatio: number;
      remainingPayments: number;
    };
  };
}

export interface BankStatementDashboard {
  totalBalance: number;
  previousBalance: number;
  credits: number;
  debits: number;
  percentageChange: number;
  savingRate: number;
  topExpenditureCategory: {
    name: string;
    amount: number;
    percentage: number;
  };
  transactionCount: number;
  categories: Record<string, number>;
  allCategories: Array<{
    name: string;
    amount: number;
    percentage: number;
  }>;
  trends: {
    labels: string[];
    income: number[];
    expenses: number[];
  };
  recentTransactions: Array<{
    id: string;
    vendor: string;
    amount: number;
    timestamp: string;
    category: string;
    balance?: number;
    type: string;
  }>;
  topCategories: Array<{
    name: string;
    amount: number;
    percentage: number;
  }>;
  monthlyIncome: number;
  monthlyExpenses: number;
}

export interface DashboardStats {
  totalDocuments: number;
  processingDocuments: number;
  completedDocuments: number;
  failedDocuments: number;
}

/**
 * Get unified overview of all financial documents
 */
export const getUnifiedOverview = async (): Promise<{ hasAllDocuments: boolean; data: UnifiedOverviewData }> => {
  const response = await axiosInstance.get<{ success: boolean; hasAllDocuments: boolean; data: UnifiedOverviewData }>(
    API_ENDPOINTS.DASHBOARD.UNIFIED_OVERVIEW
  );
  return {
    hasAllDocuments: response.data.hasAllDocuments,
    data: response.data.data
  };
};

/**
 * Get detailed bank statement dashboard data
 */
export const getBankStatementDashboard = async (): Promise<BankStatementDashboard> => {
  const response = await axiosInstance.get<{ success: boolean; data: BankStatementDashboard }>(
    API_ENDPOINTS.DASHBOARD.BANK_STATEMENT
  );
  return response.data.data;
};

/**
 * Get dashboard statistics
 */
export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await axiosInstance.get<{ success: boolean; data: DashboardStats }>(
    API_ENDPOINTS.DASHBOARD.STATS
  );
  return response.data.data;
};

/**
 * Get general dashboard overview (legacy endpoint)
 */
export const getDashboardOverview = async (): Promise<any> => {
  const response = await axiosInstance.get(API_ENDPOINTS.DASHBOARD.OVERVIEW);
  return response.data;
};

