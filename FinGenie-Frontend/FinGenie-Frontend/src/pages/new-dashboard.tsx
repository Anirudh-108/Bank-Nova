import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  AiInsights,
  UnifiedOverview,
  TabSwitcher,
} from "../components/dashboard";
import DocumentUploadHub from "../components/dashboard/DocumentUploadHub";
import DocumentList from "../components/dashboard/DocumentList";
import Typewriter from "typewriter-effect";
import Footer from "./footer";
import { Button } from "../components/ui/button";
import {
  ArrowRight,
  Brain,
  FileText,
  BarChart3,
  Loader2,
  Files,
  CheckCircle,
  LockKeyhole,
  FolderLock,
  Grid3X3,
  LayoutDashboard,
} from "lucide-react";
import useScrollAnimation from "../hooks/useScrollAnimation";
import { useLocationWithScrollTop } from "../hooks/useLocationWithScrollTop";
import { useAppContext } from "../App";
import { useToast } from "../hooks/use-toast";
import {
  dashboardService,
  type DashboardData,
  type UnifiedOverviewData,
} from "../services/dashboard.service";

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
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

// Mock data for demonstration (fallback)
const mockFinancialData = {
  totalBalance: 24580.75,
  previousBalance: 23100.5,
  credits: 3200.0,
  debits: 1719.75,
  percentageChange: 6.4,
  categories: {
    housing: 1200,
    food: 450,
    transportation: 350,
    entertainment: 280,
    utilities: 220,
    healthcare: 180,
  },
  trends: {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    income: [4200, 4300, 4300, 4500, 4800, 5000],
    expenses: [3800, 3700, 3900, 3600, 3800, 4000],
  },
  recentTransactions: [
    {
      id: 1,
      vendor: "Amazon",
      amount: -129.99,
      timestamp: "2025-09-23T14:30:00",
      category: "Shopping",
    },
    {
      id: 2,
      vendor: "Spotify Premium",
      amount: -9.99,
      timestamp: "2025-09-22T09:15:00",
      category: "Entertainment",
    },
    {
      id: 3,
      vendor: "Salary Deposit",
      amount: 3200.0,
      timestamp: "2025-09-21T08:00:00",
      category: "Income",
    },
    {
      id: 4,
      vendor: "Whole Foods",
      amount: -87.65,
      timestamp: "2025-09-20T18:45:00",
      category: "Groceries",
    },
    {
      id: 5,
      vendor: "Uber",
      amount: -24.5,
      timestamp: "2025-09-19T22:30:00",
      category: "Transportation",
    },
  ],
  insights: [
    "Your spending on entertainment has decreased by 15% compared to last month.",
    "You've reached 80% of your monthly savings goal. Keep it up!",
    "Consider reducing restaurant expenses to meet your quarterly target.",
  ],
};

// Enhanced mock data for unified overview
const mockUnifiedData = {
  bankStatements: {
    totalBalance: 24580.75,
    totalCredits: 8500.00,
    totalDebits: 3200.00,
    monthlyIncome: 8500.00,
    monthlyExpenses: 3200.00,
    transactionCount: 47,
    topCategories: [
      { name: "Housing", amount: 1200, percentage: 37.5 },
      { name: "Food & Dining", amount: 450, percentage: 14.1 },
      { name: "Transportation", amount: 350, percentage: 10.9 },
      { name: "Entertainment", amount: 280, percentage: 8.8 },
    ],
  },
  insurance: {
    totalCoverage: 2500000,
    totalPremiums: 1200,
    policyCount: 4,
    coverageGaps: [
      { type: "Disability Insurance", gap: 500000 },
      { type: "Umbrella Policy", gap: 1000000 },
    ],
    upcomingRenewals: 2,
  },
  portfolio: {
    totalValue: 125000,
    totalGainLoss: 8500,
    gainLossPercentage: 7.3,
    topHoldings: [
      { symbol: "AAPL", value: 25000, percentage: 20 },
      { symbol: "MSFT", value: 20000, percentage: 16 },
      { symbol: "GOOGL", value: 18000, percentage: 14.4 },
      { symbol: "TSLA", value: 15000, percentage: 12 },
    ],
    diversificationScore: 78,
  },
  loans: {
    totalDebt: 450000,
    monthlyEMI: 3200,
    loanCount: 2,
    debtToIncomeRatio: 0.38,
    remainingPayments: 180,
  },
};

export default function NewDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [viewMode, setViewMode] = useState<"unified" | "detailed">("unified");
  const [selectedDocumentType, setSelectedDocumentType] = useState<"bankStatements" | "insurance" | "portfolio" | "loans">("bankStatements");
  const ctaAnim = useScrollAnimation({ animationType: "slideUp" });
  const [, setLocation] = useLocationWithScrollTop();
  const { setCurrentSection, user } = useAppContext();
  const { toast } = useToast();

  // Handle navigation to detailed view
  const handleNavigateToDetail = (documentType: 'bankStatements' | 'insurance' | 'portfolio' | 'loans') => {
    setSelectedDocumentType(documentType);
    setViewMode("detailed");
  };

  // Set the current section to user-dashboard when component mounts
  useEffect(() => {
    setCurrentSection("user-dashboard");
  }, [setCurrentSection]);

  // Fetch dashboard data - DISABLED (using unified overview instead)
  const {
    data: dashboardData,
    isLoading,
    error,
    refetch,
  } = useQuery<DashboardData>({
    queryKey: ["dashboard-data"],
    queryFn: () => {
      console.log("NewDashboard: useQuery triggered - fetching dashboard data");
      return dashboardService.getDashboardData();
    },
    enabled: false, // Disabled - using unified overview endpoint instead
    refetchOnWindowFocus: false,
    retry: 1,
  });

  // Unified overview data is now fetched by UnifiedOverview component itself
  // Keeping this query disabled to avoid duplicate API calls
  const {
    refetch: refetchUnified,
  } = useQuery<{ hasAllDocuments: boolean; data: UnifiedOverviewData }>({
    queryKey: ["unified-overview"],
    queryFn: () => {
      console.log("NewDashboard: Fetching unified overview data from PDFs");
      return dashboardService.getUnifiedOverview();
    },
    enabled: false, // Disabled - UnifiedOverview component fetches its own data
    refetchOnWindowFocus: false,
    retry: 1,
  });

  // Fetch user documents for the documents tab
  const {
    data: documentsData,
    isLoading: isLoadingDocuments,
    refetch: refetchDocuments,
  } = useQuery({
    queryKey: ["user-documents"],
    queryFn: () => {
      console.log("NewDashboard: Fetching user documents");
      return dashboardService.getUserDocuments();
    },
    enabled: !!user && activeTab === "documents",
    refetchOnWindowFocus: false,
    retry: 1,
  });

  // Debug logging
  useEffect(() => {
    console.log("NewDashboard: Component mounted, activeTab:", activeTab);
    console.log("NewDashboard: User logged in:", !!user);
    console.log("NewDashboard: User details:", user);
    console.log("NewDashboard: Dashboard data:", dashboardData);
    console.log("NewDashboard: Loading state:", isLoading);
    console.log("NewDashboard: Error state:", error);
  }, [activeTab, dashboardData, isLoading, error, user]);

  const handleGetAskFin = () => {
    setLocation("/chat");
  };

  const handleFinancialInsights = () => {
    setLocation("/insights");
  };

  // Handle upload completion - refresh dashboard data
  const handleUploadComplete = (files: any[]) => {
    console.log("Documents uploaded:", files);
    toast({
      title: "Documents processed!",
      description: `${files.length} document(s) have been analyzed successfully.`,
    });
    // Refresh dashboard data after upload
    refetch();
    refetchUnified();
    refetchDocuments();
  };

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <>
            <motion.div
              className="max-w-7xl mx-auto text-left"
              initial="hidden"
              animate="visible"
              variants={containerVariants}
            >
              <motion.div variants={itemVariants} className="mb-6">
                <div>
                  <h1 className="font-outfit text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white mb-3 ">
                    Your Financial
                    <span className="text-[#FF5A48] block">
                      <Typewriter
                        options={{
                          strings: [
                            "Analytics Dashboard",
                            "Command Center",
                            "Decision Engine",
                            "Finance HQ",
                          ],
                          autoStart: true,
                          loop: true,
                          deleteSpeed: 20,
                          delay: 100,
                          cursor: " >",
                        }}
                      />
                    </span>
                  </h1>

                  <p className="text-md text-zinc-400 mb-6">
                    Real-time AI-powered analysis of your financial behavior,
                    designed to help you make smarter decisions.
                  </p>
                </div>
              </motion.div>
            </motion.div>

            {/* Loading State */}
            {isLoading && (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[#FF5A48]" />
                <span className="ml-2 text-zinc-400">
                  Loading your financial data...
                </span>
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="bg-red-900/20 border border-red-800/50 rounded-lg p-6 mb-6">
                <h3 className="text-red-400 font-semibold mb-2">
                  Unable to load dashboard data
                </h3>
                <p className="text-red-300 text-sm">
                  {error instanceof Error
                    ? error.message
                    : "An error occurred while loading your data."}
                </p>
                <Button
                  onClick={() => refetch()}
                  className="mt-3 bg-red-600 hover:bg-red-700"
                  size="sm"
                >
                  Retry
                </Button>
              </div>
            )}

            {/* Dashboard Content */}
            {!isLoading && !error && (
              <>
                {/* View Mode Switcher */}
                <motion.div variants={itemVariants} className="mb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <h2 className="text-2xl font-outfit text-white">
                        Financial Overview
                      </h2>
                      <div className="flex items-center space-x-2 bg-zinc-900 rounded-lg p-1">
                        <Button
                          variant={viewMode === "unified" ? "default" : "ghost"}
                          size="sm"
                          onClick={() => setViewMode("unified")}
                          className={`${
                            viewMode === "unified"
                              ? "bg-[#FF5A48]/90 text-white"
                              : "text-zinc-400 hover:text-white hover:bg-inherit"
                          }`}
                        >
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          Unified
                        </Button>
                        <Button
                          variant={viewMode === "detailed" ? "default" : "ghost"}
                          size="sm"
                          onClick={() => setViewMode("detailed")}
                          className={`${
                            viewMode === "detailed"
                              ? "bg-[#FF5A48]/90 text-white"
                              : "text-zinc-400 hover:text-white hover:bg-inherit"
                          }`}
                        >
                          <Grid3X3 className="mr-2 h-4 w-4" />
                          Detailed
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Unified Overview */}
                {viewMode === "unified" && (
                  <motion.div variants={itemVariants}>
                    {/* UnifiedOverview now handles its own loading and data fetching */}
                    <UnifiedOverview 
                      data={mockUnifiedData} 
                      onNavigateToDetail={handleNavigateToDetail}
                      onUploadClick={() => setActiveTab("documents")}
                    />
                  </motion.div>
                )}

                {/* Detailed Tab View */}
                {viewMode === "detailed" && (
                  <motion.div variants={itemVariants}>
                    <TabSwitcher 
                      data={mockUnifiedData} 
                      initialActiveTab={selectedDocumentType} 
                    />
                  </motion.div>
                )}

                {/* AI Insights Section */}
                <motion.div variants={itemVariants} className="mt-8">
                  <AiInsights
                    insights={
                      dashboardData?.insights || mockFinancialData.insights
                    }
                  />
                </motion.div>
              </>
            )}

            <motion.section
              ref={ctaAnim.ref}
              variants={ctaAnim.variants}
              initial={ctaAnim.initial}
              animate={ctaAnim.animate}
              viewport={ctaAnim.viewport}
              className="py-20 bg-black"
            >
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-[-80px]">
                <h2 className="font-outfit text-3xl sm:text-4xl text-foreground mb-6">
                  Want personalized financial guidance?
                </h2>
                <p className="text-xl text-zinc-400 mb-8">
                  AskFin is your AI-powered assistant that helps you understand
                  spending patterns, forecast savings, and make smarter money
                  decisions—instantly.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button
                    size="lg"
                    onClick={handleGetAskFin}
                    className="h-13 bg-[#FF5A48] hover:bg-white hover:text-black text-white px-8 py-3 text-lg font-normal rounded-m"
                    data-testid="final-demo-button"
                  >
                    Chat with AskFin
                    <Brain className="mr-2 h-5 w-5" />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={handleFinancialInsights}
                    className="group bg-zinc-900 hover:bg-zinc-800 h-13 px-8 py-3 text-lg font-normal rounded-m border-border"
                    data-testid="final-start-button"
                  >
                    View Financial Insights
                    <span className="transform text-2xl font-bold transition-transform duration-300 ease-in-out group-hover:translate-x-1">
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </span>
                  </Button>
                </div>
              </div>
            </motion.section>
          </>
        );
      case "documents":
        return (
          <motion.div
            className="max-w-7xl mx-auto"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
          >
            <motion.div variants={itemVariants} className="mb-10">
              <h1 className="font-outfit text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white mb-3 flex items-center">
                <span>Your Documents</span>
                <span className="text-[#FF5A48] ml-2">
                  <Typewriter
                    options={{
                      strings: [
                        "Upload Hub",
                        "Statement Vault",
                        "Insight Dock",
                      ],
                      autoStart: true,
                      loop: true,
                      deleteSpeed: 20,
                      delay: 100,
                      cursor: " >",
                    }}
                  />
                </span>
              </h1>
              <p className="text-md text-zinc-400 mb-6">
                Upload your financial documents securely and let our AI analyze
                them for comprehensive insights.
              </p>
            </motion.div>
            <DocumentUploadHub
              onUploadComplete={handleUploadComplete}
              onFilePreview={(file) => {
                console.log("Preview file:", file);
              }}
            />

            {/* Document List Section */}
            <motion.div variants={itemVariants} className="mt-8">
              <h2 className="text-xl text-white mb-4 flex items-center">
                <Files className="h-5 w-5 mr-2 text-[#FF5A48]" />
                Uploaded Documents
              </h2>

              {isLoadingDocuments ? (
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-[#FF5A48] mx-auto mb-2" />
                  <p className="text-zinc-400 text-sm">Loading documents...</p>
                </div>
              ) : documentsData && documentsData.documents && documentsData.documents.length > 0 ? (
                <DocumentList
                  documents={documentsData.documents.map((doc: any) => ({
                    id: doc.id,
                    type: doc.documentType,
                    fileName: doc.fileName,
                    uploadDate: doc.uploadDate,
                    status: doc.processingStatus || 'completed',
                    fileSize: doc.fileSize,
                    originalFileName: doc.originalFileName || doc.fileName,
                  }))}
                  onDocumentDeleted={(documentId) => {
                    console.log("Document deleted:", documentId);
                    refetchDocuments();
                    refetchUnified();
                  }}
                  onDocumentPreview={(document) => {
                    console.log("Preview document:", document);
                  }}
                />
              ) : (
                <div className="text-center py-12 bg-zinc-950 rounded-lg border border-zinc-800">
                  <Files className="h-12 w-12 text-zinc-600 mx-auto mb-3" />
                  <p className="text-zinc-400 text-base mb-2">No documents uploaded yet</p>
                  <p className="text-zinc-500 text-sm">
                    Upload documents above to view them here
                  </p>
                </div>
              )}
            </motion.div>

            {/* Professional Footer Section */}
            <motion.div
              variants={itemVariants}
              className="bg-zinc-950 !mt-20 rounded-lg p-6 border border-zinc-700/30"
            >
              {/* Footer Header */}
              <div className="text-center mb-8">
                <h3 className="text-2xl font-outfit font-normal text-white mb-3">
                  Trusted by Financial Professionals Worldwide
                </h3>
                <p className="text-zinc-400 max-w-2xl mx-auto">
                  Join thousands of users who trust FinGenie with their
                  sensitive financial documents. Enterprise-grade security
                  ensures your data remains protected.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Security Assurance */}
                <div className="text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center mx-auto">
                    <FolderLock className="h-6 w-6 text-green-500/90" />
                  </div>
                  <h4 className="text-lg font-semibold text-white">
                    Bank-Grade Security
                  </h4>
                  <p className="text-sm text-zinc-400">
                    256-bit encryption ensures your financial documents are
                    protected with the same security standards used by major
                    banks.
                  </p>
                </div>

                {/* Privacy Protection */}
                <div className="text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center mx-auto">
                    <LockKeyhole className="h-6 w-6 text-blue-500/90" />
                  </div>
                  <h4 className="text-lg font-semibold text-white">
                    Complete Privacy
                  </h4>
                  <p className="text-sm text-zinc-400">
                    Your documents are processed locally and automatically
                    deleted after analysis. We never store your personal
                    financial data.
                  </p>
                </div>

                {/* Compliance Standards */}
                <div className="text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center mx-auto">
                    <CheckCircle className="h-6 w-6 text-purple-500/90" />
                  </div>
                  <h4 className="text-lg font-semibold text-white">
                    Industry Compliant
                  </h4>
                  <p className="text-sm text-zinc-400">
                    SOC 2 Type II certified infrastructure meets the highest
                    standards for financial data processing and security.
                  </p>
                </div>
              </div>

              {/* Trust Indicators */}
              <div className="mt-8 pt-6 border-t border-zinc-700/30">
                <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
                  <div className="flex items-center space-x-6">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-sm text-zinc-300 font-medium">
                        SSL Secured
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                      <span className="text-sm text-zinc-300 font-medium">
                        GDPR Compliant
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                      <span className="text-sm text-zinc-300 font-medium">
                        SOC 2 Certified
                      </span>
                    </div>
                  </div>
                  <div className="text-center md:text-right">
                    <p className="text-xs text-zinc-500">
                      Trusted by thousands of users worldwide
                    </p>
                    <p className="text-xs text-zinc-600 mt-1">
                      FinGenie • Enterprise Financial Solutions
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-black text-zinc-50 pt-16 min-h-screen ">
      {/* Main layout with centered content */}
      <div className="mx-auto max-w-7xl relative px-4 sm:px-6 lg:px-8 ">
        {/* Tab Navigation */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="pt-6 pb-2"
        >
          <div className="flex items-center space-x-8 border-b border-zinc-800/30">
            <button
              onClick={() => setActiveTab("overview")}
              className={`relative pb-3 px-1 text-sm font-medium transition-all duration-200 ${
                activeTab === "overview"
                  ? "text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <div className="flex items-center space-x-2">
                <BarChart3 className="h-4 w-4" />
                <span>Overview</span>
              </div>
              {activeTab === "overview" && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FF5A48]"
                  initial={false}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
            </button>
            <button
              onClick={() => setActiveTab("documents")}
              className={`relative pb-3 px-1 text-sm font-medium transition-all duration-200 ${
                activeTab === "documents"
                  ? "text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4" />
                <span>Documents</span>
              </div>
              {activeTab === "documents" && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FF5A48]"
                  initial={false}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
            </button>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="py-6 pb-24">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            {renderContent()}
          </motion.div>
        </div>
      </div>

      {/* Footer Component */}
      <Footer />
    </div>
  );
}
