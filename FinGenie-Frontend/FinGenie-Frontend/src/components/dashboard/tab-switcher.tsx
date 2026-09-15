import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  CreditCard,
  Shield,
  TrendingUp,
  FileText,
  BarChart3,
  Calendar,
  Target,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Progress } from "../ui/progress";
import { formatCurrency, formatPercentage } from "../../utils/formatting";
import { DetailedBankingDashboard } from "./detailed-banking-dashboard";
import { dashboardService } from "../../services/dashboard.service";

// Animation variants
const tabVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.3,
      ease: "easeOut",
    },
  },
  exit: {
    opacity: 0,
    x: 20,
    transition: {
      duration: 0.2,
    },
  },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut",
    },
  },
};

interface TabSwitcherProps {
  data: {
    bankStatements: any;
    insurance: any;
    portfolio: any;
    loans: any;
  };
  initialActiveTab?: 'bankStatements' | 'insurance' | 'portfolio' | 'loans';
}

const tabs = [
  {
    id: "bank",
    label: "Banking",
    icon: CreditCard,
    color: "blue",
    description: "Transaction analysis & cash flow",
  },
  {
    id: "insurance",
    label: "Insurance",
    icon: Shield,
    color: "green",
    description: "Coverage & policy management",
  },
  {
    id: "portfolio",
    label: "Portfolio",
    icon: TrendingUp,
    color: "purple",
    description: "Investment performance & holdings",
  },
  {
    id: "loans",
    label: "Loans",
    icon: FileText,
    color: "orange",
    description: "Debt management & payments",
  },
];

export function TabSwitcher({ data, initialActiveTab = "bankStatements" }: TabSwitcherProps) {
  const [activeTab, setActiveTab] = useState(initialActiveTab === "bankStatements" ? "bank" : initialActiveTab);

  // Fetch bank statement dashboard data when Banking tab is selected
  const {
    data: bankStatementData,
    isLoading: isLoadingBankData,
    error: bankDataError,
  } = useQuery({
    queryKey: ["bank-statement-dashboard"],
    queryFn: () => dashboardService.getBankStatementDashboard(),
    enabled: activeTab === "bank", // Only fetch when Banking tab is active
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const getColorClasses = (color: string) => {
    const colorMap = {
      blue: {
        bg: "bg-[#FF5A48]/10",
        border: "border-[#FF5A48]/30",
        text: "text-[#FF5A48]",
        icon: "text-[#FF5A48]",
        badge: "bg-[#FF5A48]/20 text-[#FF5A48] border-[#FF5A48]/30",
      },
      green: {
        bg: "bg-green-500/10",
        border: "border-green-500/30",
        text: "text-green-400",
        icon: "text-green-400",
        badge: "bg-green-500/20 text-green-400 border-green-500/30",
      },
      purple: {
        bg: "bg-purple-500/10",
        border: "border-purple-500/30",
        text: "text-purple-400",
        icon: "text-purple-400",
        badge: "bg-purple-500/20 text-purple-400 border-purple-500/30",
      },
      orange: {
        bg: "bg-orange-500/10",
        border: "border-orange-500/30",
        text: "text-orange-400",
        icon: "text-orange-400",
        badge: "bg-orange-500/20 text-orange-400 border-orange-500/30",
      },
    };
    return colorMap[color as keyof typeof colorMap];
  };

  const renderBankDashboard = () => {
    // Show loading state
    if (isLoadingBankData) {
      return (
        <motion.div
          key="bank-loading"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="flex items-center justify-center min-h-[400px]"
        >
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="h-12 w-12 text-[#FF5A48] animate-spin" />
            <p className="text-zinc-400 text-lg">Loading banking data...</p>
          </div>
        </motion.div>
      );
    }

    // Show error state
    if (bankDataError) {
      return (
        <motion.div
          key="bank-error"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="flex items-center justify-center min-h-[400px]"
        >
          <Card className="bg-red-950/20 border-red-500/30 max-w-md">
            <CardContent className="p-6">
              <div className="flex flex-col items-center text-center space-y-3">
                <AlertTriangle className="h-12 w-12 text-red-400" />
                <h3 className="text-lg font-semibold text-white">Failed to Load Banking Data</h3>
                <p className="text-sm text-zinc-400">
                  {bankDataError instanceof Error ? bankDataError.message : 'Unknown error occurred'}
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      );
    }

    // Use API data if available, otherwise fallback to prop data
    const bankingData = bankStatementData || data.bankStatements;

    return <DetailedBankingDashboard data={bankingData} />;
  };

  const renderInsuranceDashboard = () => (
    <motion.div
      key="insurance"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="space-y-6"
    >
      {/* Coverage Overview */}
      <motion.div variants={itemVariants}>
        <Card className="bg-gradient-to-r from-green-900/20 to-green-800/10 border-green-700/30">
          <CardHeader>
            <CardTitle className="text-xl font-outfit font-bold text-white flex items-center">
              <Shield className="mr-3 h-6 w-6 text-green-400" />
              Coverage Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 rounded-lg bg-green-500/10">
                <div className="text-2xl font-outfit font-bold text-green-400">
                  {formatCurrency(data.insurance.totalCoverage)}
                </div>
                <div className="text-sm text-zinc-400">Total Coverage</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-green-500/10">
                <div className="text-2xl font-outfit font-bold text-green-400">
                  {data.insurance.policyCount}
                </div>
                <div className="text-sm text-zinc-400">Active Policies</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Coverage Gaps */}
      <motion.div variants={itemVariants}>
        <Card className="bg-gradient-to-r from-green-900/20 to-green-800/10 border-green-700/30">
          <CardHeader>
            <CardTitle className="text-xl font-outfit font-bold text-white flex items-center">
              <AlertTriangle className="mr-3 h-6 w-6 text-yellow-400" />
              Coverage Gaps
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.insurance.coverageGaps.map((gap: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <div>
                    <div className="font-medium text-yellow-400">{gap.type}</div>
                    <div className="text-sm text-zinc-400">Coverage gap identified</div>
                  </div>
                  <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                    {formatCurrency(gap.gap)}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );

  const renderPortfolioDashboard = () => (
    <motion.div
      key="portfolio"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="space-y-6"
    >
      {/* Performance Chart */}
      <motion.div variants={itemVariants}>
        <Card className="bg-gradient-to-r from-purple-900/20 to-purple-800/10 border-purple-700/30">
          <CardHeader>
            <CardTitle className="text-xl font-outfit font-bold text-white flex items-center">
              <BarChart3 className="mr-3 h-6 w-6 text-purple-400" />
              Performance Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-4 rounded-lg bg-purple-500/10">
                <div className="text-2xl font-outfit font-bold text-purple-400">
                  {formatCurrency(data.portfolio.totalValue)}
                </div>
                <div className="text-sm text-zinc-400">Total Value</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-purple-500/10">
                <div className={`text-2xl font-outfit font-bold ${
                  data.portfolio.totalGainLoss >= 0 ? "text-green-400" : "text-red-400"
                }`}>
                  {formatCurrency(data.portfolio.totalGainLoss)}
                </div>
                <div className="text-sm text-zinc-400">Gain/Loss</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-purple-500/10">
                <div className="text-2xl font-outfit font-bold text-purple-400">
                  {data.portfolio.diversificationScore}/100
                </div>
                <div className="text-sm text-zinc-400">Diversification</div>
              </div>
            </div>
            
            {/* Mock Performance Chart */}
            <div className="h-32 bg-gradient-to-r from-purple-500/10 to-purple-600/10 rounded-lg flex items-end justify-between p-4">
              {Array.from({ length: 12 }, (_, i) => (
                <div
                  key={i}
                  className="bg-purple-500/60 rounded-t w-6 hover:bg-purple-500/80 transition-colors"
                  style={{
                    height: `${Math.random() * 80 + 20}%`,
                  }}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Top Holdings */}
      <motion.div variants={itemVariants}>
        <Card className="bg-gradient-to-r from-purple-900/20 to-purple-800/10 border-purple-700/30">
          <CardHeader>
            <CardTitle className="text-xl font-outfit font-bold text-white flex items-center">
              <Target className="mr-3 h-6 w-6 text-purple-400" />
              Top Holdings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.portfolio.topHoldings.map((holding: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-purple-500/10">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                      <span className="text-xs font-bold text-purple-400">{holding.symbol}</span>
                    </div>
                    <div>
                      <div className="font-medium text-white">{holding.symbol}</div>
                      <div className="text-sm text-zinc-400">{formatPercentage(holding.percentage)} of portfolio</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-white">{formatCurrency(holding.value)}</div>
                    <div className="text-sm text-zinc-400">Market Value</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );

  const renderLoansDashboard = () => (
    <motion.div
      key="loans"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="space-y-6"
    >
      {/* Loan Summary */}
      <motion.div variants={itemVariants}>
        <Card className="bg-gradient-to-r from-orange-900/20 to-orange-800/10 border-orange-700/30">
          <CardHeader>
            <CardTitle className="text-xl font-outfit font-bold text-white flex items-center">
              <FileText className="mr-3 h-6 w-6 text-orange-400" />
              Loan Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center p-4 rounded-lg bg-orange-500/10">
                <div className="text-2xl font-outfit font-bold text-orange-400">
                  {formatCurrency(data.loans.totalDebt)}
                </div>
                <div className="text-sm text-zinc-400">Total Debt</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-orange-500/10">
                <div className="text-2xl font-outfit font-bold text-orange-400">
                  {formatCurrency(data.loans.monthlyEMI)}
                </div>
                <div className="text-sm text-zinc-400">Monthly EMI</div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-zinc-300">Debt-to-Income Ratio</span>
                <span className="text-sm font-medium text-white">{formatPercentage(data.loans.debtToIncomeRatio)}</span>
              </div>
              <Progress value={data.loans.debtToIncomeRatio * 100} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Payment Schedule */}
      <motion.div variants={itemVariants}>
        <Card className="bg-gradient-to-r from-orange-900/20 to-orange-800/10 border-orange-700/30">
          <CardHeader>
            <CardTitle className="text-xl font-outfit font-bold text-white flex items-center">
              <Calendar className="mr-3 h-6 w-6 text-orange-400" />
              Payment Schedule
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center p-6 rounded-lg bg-orange-500/10">
              <div className="text-3xl font-outfit font-bold text-orange-400 mb-2">
                {data.loans.remainingPayments}
              </div>
              <div className="text-sm text-zinc-400">Months Remaining</div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case "bank":
        return renderBankDashboard();
      case "insurance":
        return renderInsuranceDashboard();
      case "portfolio":
        return renderPortfolioDashboard();
      case "loans":
        return renderLoansDashboard();
      default:
        return renderBankDashboard();
    }
  };

  return (
    <div className="space-y-6">
      {/* Tab Navigation - Futuristic Card Grid */}
      <div className="relative">
        {/* Background glow effect */}
        <div className="absolute -inset-1 bg-gradient-to-r from-[#FF5A48]/5 via-purple-500/5 to-blue-500/5 rounded-2xl blur-lg opacity-40" />
        
        <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {tabs.map((tab) => {
            const colors = getColorClasses(tab.color);
            const isActive = activeTab === tab.id;
            
            return (
              <motion.div
                key={tab.id}
                whileHover={{ scale: isActive ? 1 : 1.02, y: isActive ? 0 : -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ 
                  type: "spring",
                  stiffness: 400,
                  damping: 25,
                  mass: 0.5
                }}
              >
                <Card
                  className={`relative cursor-pointer overflow-hidden h-full transition-all duration-300 group ${
                    isActive
                      ? `bg-zinc-950 backdrop-blur border-2 ${colors.border} shadow-2xl`
                      : "bg-zinc-950/10 backdrop-blur border border-zinc-800 hover:border-zinc-700"
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {/* Animated gradient background */}
                  <div 
                    className={`absolute opacity-0 transition-opacity duration-300 ${
                      isActive ? 'opacity-100' : 'group-hover:opacity-50'
                    }`}
                    style={{
                      background: isActive 
                        ? `linear-gradient(135deg, ${colors.bg.replace('bg-', '').replace('/10', '')}15 0%, transparent 50%)`
                        : 'linear-gradient(135deg, rgba(63, 63, 70, 0.3) 0%, transparent 50%)'
                    }}
                  />
                  
                  {/* Top accent line with animation */}
                  {isActive && (
                    <motion.div
                      className="absolute top-0 left-0 right-0 h-0.5 rounded-t-lg"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${colors.bg.replace('bg-', '').replace('/10', '')}, transparent)`
                      }}
                      layoutId="tabIndicator"
                      transition={{ 
                        type: "spring", 
                        stiffness: 400, 
                        damping: 28,
                        mass: 0.6
                      }}
                    />
                  )}

                  {/* Glowing border effect on hover */}
                  {!isActive && (
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-zinc-700 via-zinc-600 to-zinc-700 rounded-lg opacity-0 group-hover:opacity-20 blur transition-opacity duration-300" />
                  )}

                  <CardContent className="p-4 relative z-10">
                    {/* Title with inline badge */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h3
                          className={`text-base font-outfit font-bold tracking-tight transition-all duration-300 ${
                            isActive ? `${colors.text}` : "text-zinc-300 group-hover:text-white"
                          }`}
                        >
                          {tab.label}
                        </h3>
                        
                        {/* Active badge with animation */}
                        <AnimatePresence>
                          {isActive && (
                            <motion.div
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0, opacity: 0 }}
                              transition={{ 
                                type: "spring", 
                                stiffness: 400, 
                                damping: 20,
                                duration: 0.3
                              }}
                            >
                              <Badge 
                                className={`${colors.badge} px-2 py-0.5 text-xs font-medium shadow-md`}
                                style={{
                                  boxShadow: `0 0 12px ${colors.bg.replace('bg-', '').replace('/10', '')}40`
                                }}
                              >
                                Active
                              </Badge>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      
                      <p
                        className={`text-xs leading-snug transition-all duration-300 ${
                          isActive ? "text-zinc-400" : "text-zinc-500 group-hover:text-zinc-400"
                        }`}
                      >
                        {tab.description}
                      </p>
                    </div>

                    {/* Corner accent for active tab */}
                    {isActive && (
                      <motion.div
                        className="absolute top-0 right-0 w-16 h-16 opacity-15"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 0.15 }}
                        transition={{ 
                          type: "spring",
                          stiffness: 300,
                          damping: 20,
                          duration: 0.4
                        }}
                        style={{
                          background: `radial-gradient(circle at top right, ${colors.bg.replace('bg-', '').replace('/10', '')}60, transparent 70%)`
                        }}
                      />
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Tab Content with enhanced transitions */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          variants={tabVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {renderTabContent()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
