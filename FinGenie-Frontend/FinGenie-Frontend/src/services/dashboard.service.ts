/**
 * Dashboard Service
 * Refactored to use Axios-based API layer for better maintainability
 */

import * as dashboardApi from '../api/services/dashboard.api';
import * as documentsApi from '../api/services/documents.api';

export interface DashboardData {
  summary: {
    totalDocuments: number;
    documentsByType: Record<string, number>;
    totalValue: number;
    recentActivity: {
      id: string;
      type: string;
      fileName: string;
      originalFileName: string;
      uploadDate: string;
      status: string;
    }[];
  };
  financialOverview: {
    totalBalance: number;
    previousBalance: number;
    credits: number;
    debits: number;
    percentageChange: number;
    categories: Record<string, number>;
    recentTransactions: any[];
  };
  bankStatements: {
    totalAccounts: number;
    totalBalance: number;
    recentTransactions: any[];
    spendingByCategory: Record<string, number>;
  };
  insurancePolicies: {
    totalPolicies: number;
    totalCoverage: number;
    policiesByType: Record<string, number>;
    upcomingRenewals: any[];
  };
  investmentPortfolios: {
    totalPortfolios: number;
    totalValue: number;
    totalGainLoss: number;
    topHoldings: any[];
    performanceByAsset: Record<string, any>;
  };
  loanDocuments: {
    totalLoans: number;
    totalDebt: number;
    monthlyPayments: number;
    loanTypes: Record<string, number>;
    paymentHistory: any[];
  };
  insights: string[];
}

export interface UnifiedOverviewData {
  bankStatements: {
    totalBalance: number;
    totalCredits: number;
    totalDebits: number;
    monthlyIncome: number;
    monthlyExpenses: number;
    transactionCount: number;
    topCategories: Array<{ name: string; amount: number; percentage: number }>;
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
}

export class DashboardService {
  /**
   * Fetch dashboard data from backend
   * Refactored to use Axios API layer
   */
  async getDashboardData(): Promise<DashboardData> {
    try {
      console.log('DashboardService: Fetching dashboard data...');
      const data = await dashboardApi.getDashboardOverview();
      console.log('DashboardService: Dashboard data received:', data);
      return data;
    } catch (error) {
      console.error('DashboardService: Failed to fetch dashboard data:', error);
      throw error;
    }
  }

  /**
   * Get document statistics
   * Refactored to use Axios API layer
   */
  async getDocumentStats(): Promise<dashboardApi.DashboardStats> {
    try {
      console.log('DashboardService: Fetching document stats...');
      const stats = await dashboardApi.getDashboardStats();
      console.log('DashboardService: Document stats received:', stats);
      return stats;
    } catch (error) {
      console.error('DashboardService: Failed to fetch document stats:', error);
      throw error;
    }
  }

  /**
   * Fetch unified overview data for the unified dashboard
   * Returns data extracted from all uploaded PDF documents
   * Refactored to use Axios API layer
   */
  async getUnifiedOverview(): Promise<{hasAllDocuments: boolean; data: UnifiedOverviewData}> {
    try {
      console.log('DashboardService: Fetching unified overview data...');
      const result = await dashboardApi.getUnifiedOverview();
      console.log('DashboardService: Unified overview data received:', result);
      return result;
    } catch (error) {
      console.error('DashboardService: Failed to fetch unified overview data:', error);
      throw error;
    }
  }

  /**
   * Fetch detailed bank statement dashboard data
   * Returns comprehensive banking information for the Banking tab
   * Refactored to use Axios API layer
   */
  async getBankStatementDashboard(): Promise<dashboardApi.BankStatementDashboard> {
    try {
      console.log('DashboardService: Fetching bank statement dashboard data...');
      const data = await dashboardApi.getBankStatementDashboard();
      console.log('DashboardService: Bank statement dashboard data received:', data);
      return data;
    } catch (error) {
      console.error('DashboardService: Failed to fetch bank statement dashboard data:', error);
      throw error;
    }
  }

  /**
   * Fetch user uploaded documents
   * Returns list of documents with metadata
   * Refactored to use Axios API layer
   */
  async getUserDocuments(): Promise<documentsApi.DocumentsResponse> {
    try {
      console.log('DashboardService: Fetching user documents...');
      const data = await documentsApi.getUserDocuments();
      console.log('DashboardService: User documents received:', data);
      return data;
    } catch (error) {
      console.error('DashboardService: Failed to fetch user documents:', error);
      throw error;
    }
  }
}

export const dashboardService = new DashboardService();
