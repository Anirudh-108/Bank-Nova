import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  CreditCard,
  Shield,
  TrendingUp,
  FileText,
  Target,
  Activity,
  PieChart,
  ArrowUpRight,
  Calendar,
  Wallet,
  LineChart,
  ShoppingBag,
  PiggyBank,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { formatCurrency, formatPercentage } from "../../utils/formatting";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title as ChartTitle,
  Tooltip as ChartTooltip,
  Legend,
  Filler,
} from "chart.js";
import { DataFallback } from "./data-fallback";
import { dashboardService } from "../../services/dashboard.service";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  ChartTitle,
  ChartTooltip,
  Legend,
  Filler
);

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

interface UnifiedOverviewProps {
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
  onNavigateToDetail?: (
    documentType: "bankStatements" | "insurance" | "portfolio" | "loans"
  ) => void;
  onUploadClick?: () => void;
}

export function UnifiedOverview({
  data: propsData,
  onNavigateToDetail,
  onUploadClick,
}: UnifiedOverviewProps) {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [hiddenAssets, setHiddenAssets] = useState<Set<number>>(new Set());

  // Fetch unified overview data from API
  const {
    data: apiData,
    isLoading: isLoadingUnifiedData,
    error: unifiedDataError,
  } = useQuery({
    queryKey: ["unified-overview-dashboard"],
    queryFn: () => dashboardService.getUnifiedOverview(),
    refetchOnWindowFocus: false,
    retry: 1,
  });

  // Use API data if available, fallback to props
  const data = apiData?.data || propsData;

  // Helper functions to check if data is available
  const hasBankData = () => {
    return (
      data.bankStatements &&
      (data.bankStatements.transactionCount > 0 ||
        data.bankStatements.totalBalance !== 0 ||
        data.bankStatements.totalCredits !== 0 ||
        data.bankStatements.totalDebits !== 0)
    );
  };

  const hasInsuranceData = () => {
    return (
      data.insurance &&
      (data.insurance.policyCount > 0 ||
        data.insurance.totalCoverage !== 0 ||
        data.insurance.totalPremiums !== 0)
    );
  };

  const hasPortfolioData = () => {
    return (
      data.portfolio &&
      (data.portfolio.totalValue !== 0 ||
        data.portfolio.topHoldings?.length > 0)
    );
  };

  const hasLoanData = () => {
    return (
      data.loans &&
      (data.loans.loanCount > 0 ||
        data.loans.totalDebt !== 0 ||
        data.loans.monthlyEMI !== 0)
    );
  };

  // Navigate to document upload section
  const handleNavigateToUpload = (documentType: string) => {
    console.log(`Navigate to upload page for: ${documentType}`);
    // Call the callback to switch to documents tab
    if (onUploadClick) {
      onUploadClick();
    }
  };

  // Loading state
  if (isLoadingUnifiedData) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-12 w-12 text-[#FF5A48] animate-spin" />
          <p className="text-zinc-400 text-lg">Loading unified dashboard...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (unifiedDataError) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="bg-red-950/20 border-red-500/30 max-w-md">
          <CardContent className="p-6">
            <div className="flex flex-col items-center text-center space-y-3">
              <AlertCircle className="h-12 w-12 text-red-400" />
              <h3 className="text-lg font-semibold text-white">Failed to Load Dashboard</h3>
              <p className="text-sm text-zinc-400">
                {unifiedDataError instanceof Error 
                  ? unifiedDataError.message 
                  : 'Unable to fetch dashboard data. Please try again.'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header with Overall Health Score */}
      {/* <motion.div variants={itemVariants} className="relative">
        <Card className="bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 border-zinc-700 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-[#FF5A48]/5 via-transparent to-[#FF5A48]/5" />
          <CardHeader className="relative">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-outfit font-bold text-white flex items-center">
                  <Zap className="mr-3 h-7 w-7 text-[#FF5A48]" />
                  Financial Overview
                </CardTitle>
                <p className="text-zinc-400 mt-2">
                  Unified insights from all your financial documents
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-outfit font-bold text-white">
                  {healthScore}/100
                </div>
                <div className="text-sm text-zinc-400">Health Score</div>
                <Progress 
                  value={healthScore} 
                  className="w-32 mt-2"
                />
              </div>
            </div>
          </CardHeader>
        </Card>
      </motion.div> */}

      {/* Main Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Bank Statements Card */}
        <motion.div variants={itemVariants}>
          {hasBankData() ? (
            <div
              onMouseEnter={() => setHoveredCard("bank")}
              onMouseLeave={() => setHoveredCard(null)}
              className="relative group cursor-pointer h-full"
              onClick={() => onNavigateToDetail?.("bankStatements")}
            >
              <Card className="bg-zinc-950 border-blue-700/30 hover:border-blue-600/50 transition-all duration-300 h-full hover:shadow-lg hover:shadow-blue-500/10">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent rounded-lg" />
                <div
                  className={`absolute inset-0 rounded-lg transition-opacity duration-300 ${
                    hoveredCard === "bank" ? "bg-blue-900/10" : "bg-transparent"
                  }`}
                />

                <CardHeader className="relative pb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                        <CreditCard className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-lg font-outfit font-medium text-white">
                          Banking
                        </CardTitle>
                        <p className="text-xs text-zinc-400">Cash Flow</p>
                      </div>
                    </div>
                    <Badge
                      variant="secondary"
                      className="bg-blue-500/20 text-blue-400 border-blue-500/30"
                    >
                      {data.bankStatements.transactionCount} txns
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="relative space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-zinc-400">Total Balance</span>
                      <span className="text-lg font-outfit font-semibold text-white">
                        {formatCurrency(data.bankStatements.totalBalance)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-zinc-400">Total Credits</span>
                      <span className="text-sm font-medium text-green-400">
                        {formatCurrency(data.bankStatements.totalCredits)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-zinc-400">Total Debits</span>
                      <span className="text-sm font-medium text-red-400">
                        {formatCurrency(data.bankStatements.totalDebits)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-700/50">
                    <div className="text-xs text-zinc-400 mb-2">Top Categories</div>
                    <div className="space-y-1">
                      {data.bankStatements.topCategories && data.bankStatements.topCategories.length > 0 ? (
                        data.bankStatements.topCategories
                          .slice(0, 2)
                          .map((category, index) => (
                            <div
                              key={index}
                              className="flex justify-between items-center"
                            >
                              <span className="text-xs text-zinc-300">
                                {category.name}
                              </span>
                              <span className="text-xs font-medium text-zinc-200">
                                {formatCurrency(category.amount)}
                              </span>
                            </div>
                          ))
                      ) : (
                        <p className="text-xs text-zinc-500 text-center py-2">No category data</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <DataFallback
              icon={CreditCard}
              title="Bank Statements"
              description="Upload your bank statements to track cash flow, analyze spending patterns, and get insights into your financial health."
              color="blue"
              onUploadClick={() => handleNavigateToUpload("bankStatements")}
            />
          )}
        </motion.div>

        {/* Insurance Card */}
        <motion.div variants={itemVariants}>
          {hasInsuranceData() ? (
            <div
              onMouseEnter={() => setHoveredCard("insurance")}
              onMouseLeave={() => setHoveredCard(null)}
              className="relative group cursor-pointer h-full"
              onClick={() => onNavigateToDetail?.("insurance")}
            >
              <Card className="bg-zinc-950 border-green-700/30 hover:border-green-600/50 transition-all duration-300 h-full hover:shadow-lg hover:shadow-green-500/10">
                <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent rounded-lg" />
                <div
                  className={`absolute inset-0 rounded-lg transition-opacity duration-300 ${
                    hoveredCard === "insurance"
                      ? "bg-green-900/10"
                      : "bg-transparent"
                  }`}
                />

                <CardHeader className="relative pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-lg bg-green-500/20 text-green-400">
                        <Shield className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-lg font-outfit font-medium text-white">
                          Insurance
                        </CardTitle>
                        <p className="text-xs text-zinc-400">Protection</p>
                      </div>
                    </div>
                    <Badge
                      variant="secondary"
                      className="bg-green-500/20 text-green-400 border-green-500/30"
                    >
                      {data.insurance.policyCount} policies
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="relative space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-zinc-400">Total Coverage</span>
                      <span className="text-lg font-outfit font-semibold text-white">
                        {formatCurrency(data.insurance.totalCoverage)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-zinc-400">
                        Monthly Premiums
                      </span>
                      <span className="text-sm font-medium text-green-400">
                        {formatCurrency(data.insurance.totalPremiums)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-zinc-400">
                        Upcoming Renewals
                      </span>
                      <span className="text-sm font-medium text-yellow-400">
                        {data.insurance.upcomingRenewals}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-700/50">
                    <div className="text-xs text-zinc-400 mb-2">Coverage Gaps</div>
                    <div className="space-y-1">
                      {data.insurance.coverageGaps.slice(0, 2).map((gap, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center"
                        >
                          <span className="text-xs text-zinc-300">{gap.type}</span>
                          <span className="text-xs font-medium text-red-400">
                            {formatCurrency(gap.gap)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <DataFallback
              icon={Shield}
              title="Insurance Information"
              description="Upload your insurance documents to track coverage, monitor premiums, and identify potential gaps in protection."
              color="green"
              onUploadClick={() => handleNavigateToUpload("insurance")}
            />
          )}
        </motion.div>

        {/* Portfolio Card */}
        <motion.div variants={itemVariants}>
          {hasPortfolioData() ? (
            <div
              onMouseEnter={() => setHoveredCard("portfolio")}
              onMouseLeave={() => setHoveredCard(null)}
              className="relative group cursor-pointer h-full"
              onClick={() => onNavigateToDetail?.("portfolio")}
            >
              <Card className="bg-zinc-950 border-purple-700/30 hover:border-purple-600/50 transition-all duration-300 h-full hover:shadow-lg hover:shadow-purple-500/10">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent rounded-lg" />
                <div
                  className={`absolute inset-0 rounded-lg transition-opacity duration-300 ${
                    hoveredCard === "portfolio"
                      ? "bg-purple-900/10"
                      : "bg-transparent"
                  }`}
                />

                <CardHeader className="relative pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400">
                        <TrendingUp className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-lg font-outfit font-medium text-white">
                          Portfolio
                        </CardTitle>
                        <p className="text-xs text-zinc-400">Investments</p>
                      </div>
                    </div>
                    <Badge
                      variant="secondary"
                      className={`${
                        data.portfolio.gainLossPercentage >= 0
                          ? "bg-green-500/20 text-green-400 border-green-500/30"
                          : "bg-red-500/20 text-red-400 border-red-500/30"
                      }`}
                    >
                      {data.portfolio.gainLossPercentage >= 0 ? "+" : ""}
                      {formatPercentage(data.portfolio.gainLossPercentage)}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="relative space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-zinc-400">Total Value</span>
                      <span className="text-lg font-outfit font-semibold text-white">
                        {formatCurrency(data.portfolio.totalValue)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-zinc-400">Gain/Loss</span>
                      <span
                        className={`text-sm font-medium ${
                          data.portfolio.totalGainLoss >= 0
                            ? "text-green-400"
                            : "text-red-400"
                        }`}
                      >
                        {formatCurrency(data.portfolio.totalGainLoss)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-zinc-400">Diversification</span>
                      <span className="text-sm font-medium text-blue-400">
                        {data.portfolio.diversificationScore}/100
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-700/50">
                    <div className="text-xs text-zinc-400 mb-2">Top Holdings</div>
                    <div className="space-y-1">
                      {data.portfolio.topHoldings
                        .slice(0, 2)
                        .map((holding, index) => (
                          <div
                            key={index}
                            className="flex justify-between items-center"
                          >
                            <span className="text-xs text-zinc-300">
                              {holding.symbol}
                            </span>
                            <span className="text-xs font-medium text-zinc-200">
                              {formatCurrency(holding.value)}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <DataFallback
              icon={TrendingUp}
              title="Stock Portfolio"
              description="Upload your stock portfolio reports to track investments, monitor performance, and optimize asset allocation."
              color="purple"
              onUploadClick={() => handleNavigateToUpload("portfolio")}
            />
          )}
        </motion.div>

        {/* Loans Card */}
        <motion.div variants={itemVariants}>
          {hasLoanData() ? (
            <div
              onMouseEnter={() => setHoveredCard("loans")}
              onMouseLeave={() => setHoveredCard(null)}
              className="relative group cursor-pointer h-full"
              onClick={() => onNavigateToDetail?.("loans")}
            >
              <Card className="bg-zinc-950 border-orange-700/30 hover:border-orange-600/50 transition-all duration-300 h-full hover:shadow-lg hover:shadow-orange-500/10">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent rounded-lg" />
                <div
                  className={`absolute inset-0 rounded-lg transition-opacity duration-300 ${
                    hoveredCard === "loans" ? "bg-orange-900/10" : "bg-transparent"
                  }`}
                />

                <CardHeader className="relative pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-lg bg-orange-500/20 text-orange-400">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-lg font-outfit font-medium text-white">
                          Loans
                        </CardTitle>
                        <p className="text-xs text-zinc-400">Debt Management</p>
                      </div>
                    </div>
                    <Badge
                      variant="secondary"
                      className="bg-orange-500/20 text-orange-400 border-orange-500/30"
                    >
                      {data.loans.loanCount} loans
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="relative space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-zinc-400">Total Debt</span>
                      <span className="text-lg font-outfit font-semibold text-white">
                        {formatCurrency(data.loans.totalDebt)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-zinc-400">Monthly EMI</span>
                      <span className="text-sm font-medium text-orange-400">
                        {formatCurrency(data.loans.monthlyEMI)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-zinc-400">Debt-to-Income</span>
                      <span className="text-sm font-medium text-red-400">
                        {formatPercentage(data.loans.debtToIncomeRatio)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-700/50">
                    <div className="text-xs text-zinc-400 mb-2">
                      Remaining Payments
                    </div>
                    <div className="text-sm font-medium text-zinc-200">
                      {data.loans.remainingPayments} months
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <DataFallback
              icon={FileText}
              title="Loan Documents"
              description="Upload your loan documents to track debt, monitor EMI payments, and manage your repayment schedule effectively."
              color="orange"
              onUploadClick={() => handleNavigateToUpload("loans")}
            />
          )}
        </motion.div>
      </div>

      {/* Quick Insights Row */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <Card className="relative bg-zinc-950 border-zinc-700 hover:border-[#FF5A48]/50 transition-all duration-500 overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-[#FF5A48]/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <CardContent className="p-6 relative">
            {data.bankStatements.totalBalance === 0 && 
             data.portfolio.totalValue === 0 && 
             data.loans.totalDebt === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-4">
                <div className="rounded-full bg-zinc-800/50 p-3 mb-2">
                  <Target className="h-5 w-5 text-zinc-500" />
                </div>
                <h3 className="text-sm font-medium text-zinc-300 mb-1">
                  No data available
                </h3>
                <p className="text-xs text-zinc-500">
                  Upload financial documents
                </p>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-[#FF5A48]/20 text-[#FF5A48] group-hover:bg-[#FF5A48]/30 transition-colors duration-300">
                  <Target className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-medium text-white">Net Worth</div>
                  <div className="text-lg font-outfit font-bold text-white">
                    {formatCurrency(
                      data.bankStatements.totalBalance +
                        data.portfolio.totalValue -
                        data.loans.totalDebt
                    )}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="relative bg-zinc-950 border-zinc-700 hover:border-green-500/50 transition-all duration-500 overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 via-transparent to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <CardContent className="p-6 relative">
            {data.bankStatements.monthlyIncome === 0 && 
             data.bankStatements.monthlyExpenses === 0 && 
             data.insurance.totalPremiums === 0 && 
             data.loans.monthlyEMI === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-4">
                <div className="rounded-full bg-zinc-800/50 p-3 mb-2">
                  <Activity className="h-5 w-5 text-zinc-500" />
                </div>
                <h3 className="text-sm font-medium text-zinc-300 mb-1">
                  No surplus data
                </h3>
                <p className="text-xs text-zinc-500">
                  Upload bank statements
                </p>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-green-500/20 text-green-400 group-hover:bg-green-500/30 transition-colors duration-300">
                  <Activity className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-medium text-white">
                    Monthly Surplus
                  </div>
                  <div className="text-lg font-outfit font-bold text-white">
                    {formatCurrency(
                      data.bankStatements.monthlyIncome -
                        data.bankStatements.monthlyExpenses -
                        data.insurance.totalPremiums -
                        data.loans.monthlyEMI
                    )}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="relative bg-zinc-950 border-zinc-700 hover:border-blue-500/50 transition-all duration-500 overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <CardContent className="p-6 relative">
            {data.bankStatements.totalBalance === 0 && 
             data.portfolio.totalValue === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-4">
                <div className="rounded-full bg-zinc-800/50 p-3 mb-2">
                  <PieChart className="h-5 w-5 text-zinc-500" />
                </div>
                <h3 className="text-sm font-medium text-zinc-300 mb-1">
                  No allocation data
                </h3>
                <p className="text-xs text-zinc-500">
                  Upload bank & portfolio
                </p>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400 group-hover:bg-blue-500/30 transition-colors duration-300">
                  <PieChart className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-medium text-white">
                    Asset Allocation
                  </div>
                  <div className="text-lg font-outfit font-bold text-white">
                    {formatPercentage(
                      (data.portfolio.totalValue /
                        (data.bankStatements.totalBalance +
                          data.portfolio.totalValue)) *
                        100
                    )}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Visual Analytics Section */}
      <motion.div variants={itemVariants} className="mt-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-outfit text-white">
            Visual Analytics
          </h2>
          <Badge className="bg-[#FF5A48]/20 text-[#FF5A48] border-[#FF5A48]/30">
            Live Data
          </Badge>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Income vs Expenses Trend Chart */}
          <Card className="relative bg-zinc-950 border-zinc-800 hover:border-[#FF5A48]/50 transition-all duration-500 overflow-hidden group">
            {/* <div className="absolute inset-0 bg-gradient-to-br from-[#FF5A48]/5 via-transparent to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute -inset-0.5 bg-gradient-to-r from-[#FF5A48] via-purple-500 to-blue-500 rounded-lg opacity-0 group-hover:opacity-10 blur-sm transition-opacity duration-500" /> */}

            <CardHeader className="relative pb-3">
              <CardTitle className="text-xl font-outfit font-medium text-white flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-[#FF5A48]/20 rounded-lg flex items-center justify-center mr-3 group-hover:bg-[#FF5A48]/30 transition-colors duration-300">
                    <TrendingUp className="h-5 w-5 text-[#FF5A48]" />
                  </div>
                  Cash Flow Trends
                </div>
                {data.bankStatements.monthlyIncome > 0 && data.bankStatements.monthlyExpenses > 0 && (
                  <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-green-500/20 text-green-400">
                    <ArrowUpRight className="h-4 w-4" />
                    <span className="text-sm font-semibold">
                      +
                      {(
                        ((data.bankStatements.monthlyIncome -
                          data.bankStatements.monthlyExpenses) /
                          data.bankStatements.monthlyExpenses) *
                        100
                      ).toFixed(1)}
                      %
                    </span>
                  </div>
                )}
              </CardTitle>
            </CardHeader>

            <CardContent className="relative h-64 p-6">
              {data.bankStatements.monthlyIncome === 0 && data.bankStatements.monthlyExpenses === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="rounded-full bg-zinc-800/50 p-4 mb-4">
                    <LineChart className="h-8 w-8 text-zinc-500" />
                  </div>
                  <h3 className="text-base font-medium text-zinc-300 mb-1">
                    No cash flow data
                  </h3>
                  <p className="text-sm text-zinc-500 max-w-xs">
                    Your income and expense trends will appear here once transactions are recorded
                  </p>
                </div>
              ) : (
                <Line
                  data={{
                    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
                    datasets: [
                      {
                        label: "Income",
                        data: [
                          data.bankStatements.monthlyIncome * 0.9,
                          data.bankStatements.monthlyIncome * 0.95,
                          data.bankStatements.monthlyIncome,
                          data.bankStatements.monthlyIncome * 1.05,
                          data.bankStatements.monthlyIncome * 1.03,
                          data.bankStatements.monthlyIncome * 1.08,
                        ],
                        borderColor: "#92FE9E",
                        backgroundColor: "rgba(146, 254, 158, 0.1)",
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        pointBackgroundColor: "#92FE9E",
                        pointBorderColor: "#92FE9E",
                        pointRadius: 5,
                        pointHoverRadius: 8,
                      },
                      {
                        label: "Expenses",
                        data: [
                          data.bankStatements.monthlyExpenses * 0.95,
                          data.bankStatements.monthlyExpenses * 1.05,
                          data.bankStatements.monthlyExpenses,
                          data.bankStatements.monthlyExpenses * 0.97,
                          data.bankStatements.monthlyExpenses * 1.02,
                          data.bankStatements.monthlyExpenses * 0.98,
                        ],
                        borderColor: "#FF5A48",
                        backgroundColor: "rgba(255, 90, 72, 0.1)",
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        pointBackgroundColor: "#FF5A48",
                        pointBorderColor: "#FF5A48",
                        pointRadius: 5,
                        pointHoverRadius: 8,
                      },
                    ],
                  }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  interaction: {
                    mode: "index",
                    intersect: false,
                  },
                  plugins: {
                    legend: {
                      position: "top",
                      align: "end",
                      labels: {
                        boxWidth: 12,
                        usePointStyle: true,
                        pointStyle: "circle",
                        color: "#E4E4E7",
                        padding: 15,
                        font: {
                          size: 12,
                          family: "Outfit, sans-serif",
                        },
                      },
                    },
                    tooltip: {
                      backgroundColor: "rgba(0, 0, 0, 0.9)",
                      borderColor: "rgba(255, 90, 72, 0.5)",
                      borderWidth: 2,
                      padding: 16,
                      bodyFont: {
                        size: 13,
                        family: "Outfit, sans-serif",
                      },
                      titleFont: {
                        size: 15,
                        weight: "bold",
                        family: "Outfit, sans-serif",
                      },
                      callbacks: {
                        label: function (context: any) {
                          return `${
                            context.dataset.label
                          }: ₹${context.parsed.y.toLocaleString()}`;
                        },
                      },
                    },
                  },
                  scales: {
                    x: {
                      grid: {
                        display: false,
                      },
                      ticks: {
                        color: "#A1A1AA",
                        font: {
                          size: 11,
                          family: "Outfit, sans-serif",
                        },
                      },
                    },
                    y: {
                      grid: {
                        color: "rgba(63, 63, 70, 0.3)",
                      },
                      ticks: {
                        color: "#A1A1AA",
                        font: {
                          size: 11,
                          family: "Outfit, sans-serif",
                        },
                        callback: function (value: any) {
                          return "₹" + (value / 1000).toFixed(0) + "K";
                        },
                      },
                      border: {
                        dash: [4, 4],
                      },
                    },
                  },
                }}
              />
              )}
            </CardContent>
          </Card>

          {/* Portfolio & Insurance Distribution */}
          <Card className="relative bg-zinc-950 border-zinc-800 hover:border-purple-500/50 transition-all duration-500 overflow-hidden group">
            {/* <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 via-blue-500 to-purple-500 rounded-lg opacity-0 group-hover:opacity-10 blur-sm transition-opacity duration-500" /> */}

            <CardHeader className="relative pb-3">
              <CardTitle className="text-xl font-outfit font-medium text-white flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center mr-3 group-hover:bg-purple-500/30 transition-colors duration-300">
                    <PieChart className="h-5 w-5 text-purple-400" />
                  </div>
                  Asset Distribution
                </div>
                <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                  {data.portfolio.diversificationScore}/100
                </Badge>
              </CardTitle>
            </CardHeader>

            <CardContent className="relative h-80 p-6">
              {data.portfolio.topHoldings.length === 0 || data.portfolio.totalValue === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="rounded-full bg-zinc-800/50 p-4 mb-4">
                    <PieChart className="h-8 w-8 text-zinc-500" />
                  </div>
                  <h3 className="text-base font-medium text-zinc-300 mb-1">
                    No portfolio data
                  </h3>
                  <p className="text-sm text-zinc-500 max-w-xs">
                    Your investment portfolio and asset distribution will appear here once stock portfolio reports are uploaded
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-full">
                  {/* Chart Container */}
                  <div className="lg:col-span-2 relative flex items-center justify-center">
                    <div className="relative w-full h-64" style={{ 
                      filter: 'drop-shadow(0 0 15px rgba(146, 254, 158, 0.15)) drop-shadow(0 0 25px rgba(72, 108, 255, 0.12))' 
                    }}>
                      <Doughnut
                      data={{
                        labels: data.portfolio.topHoldings.map((h) => h.symbol),
                        datasets: [
                          {
                            data: data.portfolio.topHoldings.map((h, i) => 
                              hiddenAssets.has(i) ? 0 : h.value
                            ),
                            backgroundColor: [
                              "rgba(255, 90, 72, 0.95)",
                              "rgba(72, 108, 255, 0.95)",
                              "rgba(146, 254, 158, 0.95)",
                              "rgba(254, 146, 229, 0.95)",
                            ],
                            borderColor: [
                              "rgba(255, 90, 72, 1)",
                              "rgba(72, 108, 255, 1)",
                              "rgba(146, 254, 158, 1)",
                              "rgba(254, 146, 229, 1)",
                            ],
                            borderWidth: 3,
                            hoverBackgroundColor: [
                              "rgba(255, 90, 72, 1)",
                              "rgba(72, 108, 255, 1)",
                              "rgba(146, 254, 158, 1)",
                              "rgba(254, 146, 229, 1)",
                            ],
                            hoverBorderWidth: 4,
                            spacing: 5,
                            borderRadius: 8,
                          },
                        ],
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        cutout: "65%",
                        plugins: {
                          legend: {
                            display: false,
                          },
                          tooltip: {
                            backgroundColor: "rgba(0, 0, 0, 0.9)",
                            borderColor: "rgba(146, 254, 158, 0.5)",
                            borderWidth: 2,
                            padding: 16,
                            bodyFont: {
                              size: 13,
                              family: "Outfit, sans-serif",
                            },
                            titleFont: {
                              size: 15,
                              weight: "bold",
                              family: "Outfit, sans-serif",
                            },
                            callbacks: {
                              label: function (context: any) {
                                const label = context.label || "";
                                const value = context.parsed;
                                if (value === 0) return;
                                const total = context.dataset.data.reduce(
                                  (a: number, b: number) => a + b,
                                  0
                                );
                                if (total === 0) return `${label}: ₹${value.toLocaleString()}`;
                                const percentage = ((value / total) * 100).toFixed(
                                  1
                                );
                                return `${label}: ₹${value.toLocaleString()} (${percentage}%)`;
                              },
                            },
                          },
                        },
                      }}
                    />
                    {/* Center text - properly positioned */}
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                      <div className="text-center">
                        <div className="text-3xl font-outfit font-bold text-white">
                          ₹{(data.portfolio.topHoldings
                            .filter((_, i) => !hiddenAssets.has(i))
                            .reduce((sum, h) => sum + h.value, 0) / 1000).toFixed(0)}K
                        </div>
                        <div className="text-xs text-zinc-400 mt-1">Total Value</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Custom Legend */}
                <div className="flex flex-col justify-center space-y-3">
                  {data.portfolio.topHoldings.map((holding, index) => {
                    const colors = ["#FF5A48", "#486CFF", "#92FE9E", "#FE92E5"];
                    const isHidden = hiddenAssets.has(index);
                    const visibleTotal = data.portfolio.topHoldings
                      .filter((_, i) => !hiddenAssets.has(i))
                      .reduce((sum, h) => sum + h.value, 0);
                    const percentage = visibleTotal > 0 
                      ? ((holding.value / visibleTotal) * 100).toFixed(1)
                      : "0.0";
                    
                    const toggleAsset = () => {
                      setHiddenAssets(prev => {
                        const newSet = new Set(prev);
                        if (newSet.has(index)) {
                          newSet.delete(index);
                        } else {
                          newSet.add(index);
                        }
                        return newSet;
                      });
                    };
                    
                    return (
                      <div 
                        key={index} 
                        className={`flex items-center justify-between p-2 rounded-lg hover:bg-zinc-800/50 transition-all duration-200 cursor-pointer ${
                          isHidden ? 'opacity-40' : 'opacity-100'
                        }`}
                        onClick={toggleAsset}
                      >
                        <div className="flex items-center space-x-3">
                          <div 
                            className={`w-3 h-3 rounded-full transition-all duration-200 ${
                              isHidden ? 'opacity-50 scale-75' : 'opacity-100 scale-100'
                            }`}
                            style={{ 
                              backgroundColor: colors[index % 4],
                              boxShadow: isHidden ? 'none' : `0 0 8px ${colors[index % 4]}80, 0 0 12px ${colors[index % 4]}40`
                            }}
                          />
                          <div>
                            <div className={`text-sm font-medium transition-all duration-200 ${
                              isHidden ? 'text-zinc-300 line-through' : 'text-white'
                            }`}>
                              {holding.symbol}
                            </div>
                            <div className={`text-xs transition-all duration-200 ${
                              isHidden ? 'text-zinc-300' : 'text-zinc-400'
                            }`}>
                              {isHidden ? 'Hidden' : `${percentage}%`}
                            </div>
                          </div>
                        </div>
                        <div className={`text-sm font-semibold transition-all duration-200 ${
                          isHidden ? 'text-zinc-300' : 'text-white'
                        }`}>
                          ₹{(holding.value / 1000).toFixed(0)}K
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Second Row of Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Loan EMI Breakdown */}
          <Card className="relative bg-zinc-950 border-zinc-800 hover:border-orange-500/50 transition-all duration-500 overflow-hidden group">
            {/* <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-transparent to-red-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500 via-red-500 to-orange-500 rounded-lg opacity-0 group-hover:opacity-10 blur-sm transition-opacity duration-500" /> */}

            <CardHeader className="relative pb-3">
              <CardTitle className="text-xl font-outfit font-medium text-white flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center mr-3 group-hover:bg-orange-500/30 transition-colors duration-300">
                    <FileText className="h-5 w-5 text-orange-400" />
                  </div>
                  Loan EMI Breakdown
                </div>
                <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-zinc-800/50">
                  <Calendar className="h-4 w-4 text-zinc-400" />
                  <span className="text-sm font-medium text-white">
                    {data.loans.remainingPayments} months
                  </span>
                </div>
              </CardTitle>
            </CardHeader>

            <CardContent className="relative h-64 p-6">
              {data.loans.loanCount === 0 && data.loans.monthlyEMI === 0 && data.loans.totalDebt === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="rounded-full bg-zinc-800/50 p-4 mb-4">
                    <FileText className="h-8 w-8 text-zinc-500" />
                  </div>
                  <h3 className="text-base font-medium text-zinc-300 mb-1">
                    No loan data
                  </h3>
                  <p className="text-sm text-zinc-500 max-w-xs">
                    Your loan EMI breakdown and payment schedule will appear here once loan documents are uploaded
                  </p>
                </div>
              ) : (
                <Bar
                  data={{
                    labels: ["Home Loan", "Car Loan", "Personal"],
                    datasets: [
                      {
                        label: "Principal",
                        data: [
                          data.loans.monthlyEMI * 0.7,
                          data.loans.monthlyEMI * 0.15,
                          data.loans.monthlyEMI * 0.09,
                        ],
                        backgroundColor: "#486CFF",
                        borderRadius: 6,
                        borderSkipped: false,
                      },
                      {
                        label: "Interest",
                        data: [
                          data.loans.monthlyEMI * 0.3,
                          data.loans.monthlyEMI * 0.1,
                          data.loans.monthlyEMI * 0.06,
                        ],
                        backgroundColor: "#FF5A48",
                        borderRadius: 6,
                        borderSkipped: false,
                      },
                    ],
                  }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  interaction: {
                    mode: "index",
                    intersect: false,
                  },
                  plugins: {
                    legend: {
                      position: "top",
                      align: "end",
                      labels: {
                        boxWidth: 12,
                        usePointStyle: true,
                        pointStyle: "circle",
                        color: "#E4E4E7",
                        padding: 15,
                        font: {
                          size: 12,
                          family: "Outfit, sans-serif",
                        },
                      },
                    },
                    tooltip: {
                      backgroundColor: "rgba(0, 0, 0, 0.9)",
                      borderColor: "rgba(255, 90, 72, 0.5)",
                      borderWidth: 2,
                      padding: 16,
                      bodyFont: {
                        size: 13,
                        family: "Outfit, sans-serif",
                      },
                      titleFont: {
                        size: 15,
                        weight: "bold",
                        family: "Outfit, sans-serif",
                      },
                      callbacks: {
                        label: function (context: any) {
                          return `${
                            context.dataset.label
                          }: ₹${context.parsed.y.toLocaleString()}`;
                        },
                        footer: function (tooltipItems: any[]) {
                          const total = tooltipItems.reduce(
                            (sum, item) => sum + item.parsed.y,
                            0
                          );
                          return `Total EMI: ₹${total.toLocaleString()}`;
                        },
                      },
                    },
                  },
                  scales: {
                    x: {
                      stacked: true,
                      grid: {
                        display: false,
                      },
                      ticks: {
                        color: "#A1A1AA",
                        font: {
                          size: 11,
                          family: "Outfit, sans-serif",
                        },
                      },
                    },
                    y: {
                      stacked: true,
                      grid: {
                        color: "rgba(63, 63, 70, 0.3)",
                      },
                      ticks: {
                        color: "#A1A1AA",
                        font: {
                          size: 11,
                          family: "Outfit, sans-serif",
                        },
                        callback: function (value: any) {
                          return "₹" + (value / 1000).toFixed(0) + "K";
                        },
                      },
                      border: {
                        dash: [4, 4],
                      },
                    },
                  },
                }}
              />
              )}
            </CardContent>
          </Card>

          {/* Spending Category Breakdown */}
          <Card className="relative bg-zinc-950 border-zinc-800 hover:border-green-500/50 transition-all duration-500 overflow-hidden group">
            {/* <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 via-transparent to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute -inset-0.5 bg-gradient-to-r from-green-500 via-emerald-500 to-green-500 rounded-lg opacity-0 group-hover:opacity-10 blur-sm transition-opacity duration-500" /> */}

            <CardHeader className="relative pb-3">
              <CardTitle className="text-xl font-outfit font-medium text-white flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center mr-3 group-hover:bg-green-500/30 transition-colors duration-300">
                    <Wallet className="h-5 w-5 text-green-400" />
                  </div>
                  Top Spending Categories
                </div>
                <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                  {data.bankStatements.topCategories.length} categories
                </Badge>
              </CardTitle>
            </CardHeader>

            <CardContent className="relative p-6 space-y-4">
              {data.bankStatements.topCategories.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="rounded-full bg-zinc-800/50 p-4 mb-4">
                    <ShoppingBag className="h-8 w-8 text-zinc-500" />
                  </div>
                  <h3 className="text-base font-medium text-zinc-300 mb-1">
                    No spending categories
                  </h3>
                  <p className="text-sm text-zinc-500 max-w-xs">
                    Your top spending categories will be displayed here once transactions are categorized
                  </p>
                </div>
              ) : (
                <>
                  {data.bankStatements.topCategories.map((category, index) => (
                    <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{
                          backgroundColor: [
                            "#FF5A48",
                            "#486CFF",
                            "#92FE9E",
                            "#FE92E5",
                          ][index % 4],
                        }}
                      />
                      <span className="text-sm font-medium text-white">
                        {category.name}
                      </span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-xs text-zinc-400">
                        {formatPercentage(category.percentage)}
                      </span>
                      <span className="text-sm font-semibold text-white">
                        {formatCurrency(category.amount)}
                      </span>
                    </div>
                  </div>
                  <div className="relative h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{
                        background: `linear-gradient(90deg, ${
                          ["#FF5A48", "#486CFF", "#92FE9E", "#FE92E5"][
                            index % 4
                          ]
                        }, ${
                          ["#FF5A48", "#486CFF", "#92FE9E", "#FE92E5"][
                            index % 4
                          ]
                        }80)`,
                      }}
                      initial={{ width: 0 }}
                      animate={{ width: `${category.percentage}%` }}
                      transition={{
                        delay: index * 0.1,
                        duration: 1,
                        ease: "easeOut",
                      }}
                    />
                  </div>
                </div>
              ))}

                  <div className="pt-4 border-t border-zinc-700">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-zinc-400">
                        Total Monthly Expenses
                      </span>
                      <span className="text-lg font-outfit font-bold text-white">
                        {formatCurrency(data.bankStatements.monthlyExpenses)}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </motion.div>

      {/* Key Metrics Radial Progress */}
      <motion.div variants={itemVariants} className="mt-8">
        <h2 className="text-2xl font-outfit text-white mb-6">
          Financial Health Indicators
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {/* Savings Rate */}
          <Card className="relative bg-zinc-900/50 backdrop-blur border-zinc-800 hover:border-[#92FE9E]/50 transition-all duration-500 overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-[#92FE9E]/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardContent className="p-6 flex flex-col items-center justify-center">
              {data.bankStatements.monthlyIncome === 0 ? (
                <div className="flex flex-col items-center justify-center text-center mt-8">
                  <div className="rounded-full bg-zinc-800/50 p-3 mb-3">
                    <PiggyBank className="h-6 w-6 text-zinc-500" />
                  </div>
                  <h3 className="text-sm font-medium text-zinc-300 mb-1">
                    No savings data
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Calculated from income
                  </p>
                </div>
              ) : (
                <>
                  <div className="relative w-32 h-32 mb-4">
                <svg className="transform -rotate-90 w-32 h-32">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="rgba(63, 63, 70, 0.3)"
                    strokeWidth="12"
                    fill="none"
                  />
                  <motion.circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="#92FE9E"
                    strokeWidth="12"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 56}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 56 }}
                    animate={{
                      strokeDashoffset:
                        2 *
                        Math.PI *
                        56 *
                        (1 -
                          (data.bankStatements.monthlyIncome -
                            data.bankStatements.monthlyExpenses) /
                            data.bankStatements.monthlyIncome),
                    }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    style={{
                      filter: "drop-shadow(0 0 6px rgba(146, 254, 158, 0.5))",
                    }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-2xl font-outfit font-bold text-white">
                      {Math.round(
                        ((data.bankStatements.monthlyIncome -
                          data.bankStatements.monthlyExpenses) /
                          data.bankStatements.monthlyIncome) *
                          100
                      )}
                      %
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-center">
                <div className="text-sm font-medium text-white">
                  Savings Rate
                </div>
                <div className="text-xs text-zinc-400 mt-1">Target: 20%</div>
              </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Debt Ratio */}
          <Card className="relative bg-zinc-900/50 backdrop-blur border-zinc-800 hover:border-[#FF5A48]/50 transition-all duration-500 overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-[#FF5A48]/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardContent className="p-6 flex flex-col items-center justify-center">
              {data.loans.loanCount === 0 && data.loans.debtToIncomeRatio === 0 ? (
                <div className="flex flex-col items-center justify-center text-center mt-8">
                  <div className="rounded-full bg-zinc-800/50 p-3 mb-3">
                    <Target className="h-6 w-6 text-zinc-500" />
                  </div>
                  <h3 className="text-sm font-medium text-zinc-300 mb-1">
                    No debt data
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Upload loan documents
                  </p>
                </div>
              ) : (
                <>
                  <div className="relative w-32 h-32 mb-4">
                    <svg className="transform -rotate-90 w-32 h-32">
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="rgba(63, 63, 70, 0.3)"
                        strokeWidth="12"
                        fill="none"
                      />
                      <motion.circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="#FF5A48"
                        strokeWidth="12"
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={`${2 * Math.PI * 56}`}
                        initial={{ strokeDashoffset: 2 * Math.PI * 56 }}
                        animate={{
                          strokeDashoffset:
                            2 * Math.PI * 56 * (1 - data.loans.debtToIncomeRatio),
                        }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        style={{
                          filter: "drop-shadow(0 0 6px rgba(255, 90, 72, 0.5))",
                        }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-2xl font-outfit font-bold text-white">
                          {Math.round(data.loans.debtToIncomeRatio * 100)}%
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-medium text-white">Debt Ratio</div>
                    <div className="text-xs text-zinc-400 mt-1">
                      Target: &lt;30%
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Portfolio Growth */}
          <Card className="relative bg-zinc-900/50 backdrop-blur border-zinc-800 hover:border-[#486CFF]/50 transition-all duration-500 overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-[#486CFF]/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardContent className="p-6 flex flex-col items-center justify-center">
              {data.portfolio.totalValue === 0 && data.portfolio.topHoldings.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center mt-8">
                  <div className="rounded-full bg-zinc-800/50 p-3 mb-3">
                    <TrendingUp className="h-6 w-6 text-zinc-500" />
                  </div>
                  <h3 className="text-sm font-medium text-zinc-300 mb-1">
                    No portfolio data
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Upload stock portfolio
                  </p>
                </div>
              ) : (
                <>
                  <div className="relative w-32 h-32 mb-4">
                    <svg className="transform -rotate-90 w-32 h-32">
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="rgba(63, 63, 70, 0.3)"
                        strokeWidth="12"
                        fill="none"
                      />
                      <motion.circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="#486CFF"
                        strokeWidth="12"
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={`${2 * Math.PI * 56}`}
                        initial={{ strokeDashoffset: 2 * Math.PI * 56 }}
                        animate={{
                          strokeDashoffset:
                            2 *
                            Math.PI *
                            56 *
                            (1 -
                              Math.min(data.portfolio.gainLossPercentage / 20, 1)),
                        }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        style={{
                          filter: "drop-shadow(0 0 6px rgba(72, 108, 255, 0.5))",
                        }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-2xl font-outfit font-bold text-white">
                          {data.portfolio.gainLossPercentage.toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-medium text-white">
                      Portfolio Growth
                    </div>
                    <div className="text-xs text-zinc-400 mt-1">Year-over-Year</div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Coverage Score */}
          <Card className="relative bg-zinc-900/50 backdrop-blur border-zinc-800 hover:border-[#FE92E5]/50 transition-all duration-500 overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-[#FE92E5]/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardContent className="p-6 flex flex-col items-center justify-center">
              {data.insurance.policyCount === 0 && data.insurance.totalCoverage === 0 ? (
                <div className="flex flex-col items-center justify-center text-center mt-8">
                  <div className="rounded-full bg-zinc-800/50 p-3 mb-3">
                    <Shield className="h-6 w-6 text-zinc-500" />
                  </div>
                  <h3 className="text-sm font-medium text-zinc-300 mb-1">
                    No insurance data
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Upload insurance info
                  </p>
                </div>
              ) : (
                <>
                  <div className="relative w-32 h-32 mb-4">
                    <svg className="transform -rotate-90 w-32 h-32">
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="rgba(63, 63, 70, 0.3)"
                        strokeWidth="12"
                        fill="none"
                      />
                      <motion.circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="#FE92E5"
                        strokeWidth="12"
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={`${2 * Math.PI * 56}`}
                        initial={{ strokeDashoffset: 2 * Math.PI * 56 }}
                        animate={{
                          strokeDashoffset:
                            2 * Math.PI * 56 * (1 - data.insurance.policyCount / 6),
                        }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        style={{
                          filter: "drop-shadow(0 0 6px rgba(254, 146, 229, 0.5))",
                        }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-2xl font-outfit font-bold text-white">
                          {data.insurance.policyCount}/6
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-medium text-white">
                      Coverage Score
                    </div>
                    <div className="text-xs text-zinc-400 mt-1">
                      Active Policies
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </motion.div>
  );
}
