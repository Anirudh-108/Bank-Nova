import { useEffect, useRef, useState, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocationWithScrollTop } from "../hooks/useLocationWithScrollTop";
import { motion } from "framer-motion";
import { useAppContext } from "../App";
import { useSessionId } from "../hooks/use-session-id";
import {
  useScrollAnimation,
  useStaggerAnimation,
} from "../hooks/useScrollAnimation";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import { useToast } from "../hooks/use-toast";
import { BorderBeam } from "../components/lightswind/border-beam";
import ExpenseChart from "../components/charts/expense-chart";
import TrendChart from "../components/charts/trend-chart";
import Typewriter from "typewriter-effect";
import { DashboardLayout } from "../components/dashboard/dashboard-layout";

// Define the FinancialSummary interface to replace the missing @shared/schema import
interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  monthlySavings: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  categories: Record<string, number>;
  trends?: {
    labels: string[];
    income: number[];
    expenses: number[];
  };
  insights: string[];
}

// Define custom error for stale session handling
class StaleSessionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StaleSessionError";
  }
}
import {
  TrendingUp,
  DollarSign,
  PiggyBank,
  CreditCard,
  Lightbulb,
  CheckCircle,
  Brain,
  Target,
  Upload,
  Loader2,
  MessageSquare,
  Play,
  Zap,
  BarChart3,
  Eye,
  ArrowRight,
  IndianRupee,
} from "lucide-react";
import finGenieLogo from "../assets/FinGenie-logo.png";
import noInternetGif from "../assets/No-Internet-Connection.gif";
import Footer from "./footer";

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
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
};

export default function Dashboard() {

  const [, setLocation] = useLocationWithScrollTop();
  const { setCurrentSection } = useAppContext();
  const { sessionId, setSessionId, getFreshSessionId } = useSessionId();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  // Scroll animation hooks for different sections
  const emptyStateHeroAnim = useScrollAnimation({
    animationType: "hero",
    viewportSize: "large",
  });
  const emptyStateBadgeAnim = useScrollAnimation({
    animationType: "scale",
    viewportSize: "large",
  });
  const emptyStateButtonsAnim = useScrollAnimation({
    animationType: "slideUp",
    viewportSize: "large",
  });
  const emptyStateFeatureStagger = useStaggerAnimation({
    viewportSize: "default",
  });

  const heroSectionAnim = useScrollAnimation({
    animationType: "hero",
    viewportSize: "large",
  });
  const heroBadgeAnim = useScrollAnimation({
    animationType: "scale",
    viewportSize: "large",
  });
  const heroButtonsAnim = useScrollAnimation({
    animationType: "fadeIn",
    viewportSize: "default",
  });

  const analyticsHeaderAnim = useScrollAnimation({ animationType: "fadeIn" });
  const statsCardsStagger = useStaggerAnimation({ viewportSize: "default" });

  const chartsHeaderAnim = useScrollAnimation({ animationType: "fadeIn" });
  const chartsStagger = useStaggerAnimation({ viewportSize: "default" });

  const insightsHeaderAnim = useScrollAnimation({ animationType: "fadeIn" });
  const insightsCardAnim = useScrollAnimation({ animationType: "card" });
  const insightsContentStagger = useStaggerAnimation({
    viewportSize: "default",
  });

  const handleNavigation = (section: string, path: string) => {
    setCurrentSection(section);
    setLocation(path);
  };

  useEffect(() => {
    setCurrentSection("dashboard");
    // Note: Removed aggressive session validation that was clearing valid sessions
    // Let the React Query handle session validation more gracefully
  }, [setCurrentSection]);

  // Custom error class to distinguish 404s (stale sessionId) from other errors
  class StaleSessionError extends Error {
    constructor(message: string) {
      super(message);
      this.name = "StaleSessionError";
    }
  }

  // React Query that uses localStorage directly to eliminate timing issues
  const {
    data: analysis,
    isLoading,
    error,
    refetch,
  } = useQuery<FinancialSummary>({
    queryKey: ["/api/analysis", sessionId || "no-session"],
    // Triple-check: only enable query when sessionId exists in both hook state AND localStorage
    enabled:
      !!sessionId &&
      sessionId !== "null" &&
      !!getFreshSessionId() &&
      getFreshSessionId() !== "null",
    retry: (failureCount: number, error: Error) => {
      // Don't retry on 404 errors (stale sessionId) - prevents infinite loops
      if (error instanceof StaleSessionError) {
        return false;
      }
      // Retry other errors up to 1 time
      return failureCount < 1;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    queryFn: async () => {
      // Get fresh sessionId directly from localStorage for the API call
      const currentSessionId = getFreshSessionId();

      if (
        !currentSessionId ||
        currentSessionId === "null" ||
        currentSessionId === "undefined"
      ) {
        throw new Error("No valid sessionId available in localStorage");
      }

      console.log(
        "API call with sessionId from localStorage:",
        currentSessionId,
      );
      
      const response = await fetch(`/api/analysis/${currentSessionId}`, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        if (response.status === 404) {
          // Throw specific error for 404 (stale sessionId) - this will trigger onError
          throw new StaleSessionError(
            `Session ${currentSessionId} not found - data may have been cleared after server restart`,
          );
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("Analysis data received:", data);
      return data;
    },
  });

  // Handle StaleSessionError logic with useEffect (React Query v5 compatible)
  useEffect(() => {
    if (error) {
      console.log("Error detected:", error);
      // Only clear session for persistent 404 errors, not temporary ones
      // This prevents clearing recently uploaded sessions that haven't been processed yet
      if (
        (error.message.includes("404") ||
         error.message.includes("not found") ||
         error.name === "StaleSessionError") &&
        // Only clear if there's no recent upload activity
        !localStorage.getItem('hasUploadedCSV')
      ) {
        console.log(
          "Detected persistent stale sessionId, clearing localStorage...",
        );
        setSessionId(null);
        // Clear the error by invalidating the query with the cleared sessionId
        queryClient.removeQueries({ queryKey: ["/api/analysis"] });
      }
    }
  }, [error, setSessionId, queryClient]);

  const handleUploadClick = useCallback(() => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  }, []);

  const handleFileSelect = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      if (!file.name.toLowerCase().endsWith(".csv")) {
        toast({
          title: "Invalid file type",
          description: "Please upload a CSV file.",
          variant: "destructive",
        });
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        // 10MB
        toast({
          title: "File too large",
          description: "Please upload a file smaller than 10MB.",
          variant: "destructive",
        });
        return;
      }

      setIsUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        
        // If we have an existing session ID, include it in the request
        const existingSessionId = localStorage.getItem('fingenieSessionId');
        if (existingSessionId) {
          formData.append('sessionId', existingSessionId);
        }

        console.log("Uploading file:", file.name, "size:", file.size);
        
        // Use relative path with Vite's proxy
        const response = await fetch(`/api/upload`, {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          let errorMessage = "Upload failed";
          try {
            const errorData = await response.json();
            errorMessage = errorData.error || errorMessage;
          } catch (jsonError) {
            errorMessage = `Upload failed: ${response.status} ${response.statusText}`;
          }
          throw new Error(errorMessage);
        }

        let result;
        try {
          result = await response.json();
        } catch (err) {
          const jsonError = err instanceof Error ? err : new Error('Unknown JSON parsing error');
          throw new Error(`Failed to parse response as JSON: ${jsonError.message}`);
        }
        console.log("Upload successful:", result);

        // Simply save sessionId to localStorage and invalidate queries
        setSessionId(result.sessionId);

        // Clear old cache and refetch with new sessionId
        queryClient.removeQueries({ queryKey: ["/api/analysis"] });
        queryClient.invalidateQueries({
          queryKey: ["/api/analysis", result.sessionId],
        });

        toast({
          title: "Upload successful!",
          description: `Processed ${result.transactionsCount} transactions. Your dashboard is now updated.`,
        });
      } catch (error) {
        console.error("Upload error:", error);
        toast({
          title: "Upload failed",
          description:
            error instanceof Error ? error.message : "Failed to process file",
          variant: "destructive",
        });
      } finally {
        setIsUploading(false);
        // Reset the file input
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    },
    [setSessionId, queryClient, toast],
  );

  const handleDemoLoad = useCallback(async () => {
    try {
      const response = await fetch("/api/demo", { method: "POST" });

      if (!response.ok) {
        throw new Error("Demo load failed");
      }

      const result = await response.json();
      console.log("Demo loaded:", result);

      // Simply save sessionId to localStorage and invalidate queries
      setSessionId(result.sessionId);

      // Clear old cache and refetch with new sessionId
      queryClient.removeQueries({ queryKey: ["/api/analysis"] });
      queryClient.invalidateQueries({
        queryKey: ["/api/analysis", result.sessionId],
      });

      toast({
        title: "Demo data loaded!",
        description: "Your dashboard now shows sample financial data.",
      });
    } catch (error) {
      console.error("Demo error:", error);
      toast({
        title: "Demo failed",
        description: "Failed to load demo data. Please try again.",
        variant: "destructive",
      });
    }
  }, [setSessionId, queryClient, toast]);

  // Show futuristic empty state when no sessionId exists
  if (!sessionId || sessionId === "null") {
    return (
      <div className="min-h-screen bg-black">
        {/* Hero Section - Empty State */}
        <motion.div
          className="max-w-7xl mx-auto text-center"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="mb-8">
            <section className="relative pt-24 pb-20 px-4 sm:px-6 lg:px-8 bg-black">
              <div className="relative z-20 max-w-7xl mx-auto text-center">
                <div className="relative inline-flex items-center px-6 py-3 backdrop-blur rounded-full text-sm font-medium text-white mb-8 animate-scale-in">
                  {/* <Zap className="w-4 h-4 mr-2 text-[#FF5A48]" /> */}
                  AI-Powered Financial Dashboard
                  <BorderBeam
                    width={300}
                    height={50}
                    duration={4}
                    colorFrom="#FF5A48"
                    colorTo="#FF5A48"
                    opacity={0.8}
                    borderThickness={2}
                    beamBorderRadius={25}
                  />
                </div>

                <h1 className="font-outlet text-4xl sm:text-6xl lg:text-7xl tracking-tight text-white mb-6 animate-slide-up animate-delay-100">
                  Welcome to your
                  <span className="text-[#FF5A48] block">
                    <Typewriter
                      options={{
                        strings: [
                          "Financial Future",
                          "Investment Outlook",
                          "Prosperity Path",
                          "Wealth Evolution",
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

                <p className="text-xl text-zinc-400 max-w-3xl mx-auto mb-12 animate-slide-up animate-delay-200">
                  Upload your bank statement to unlock AI-powered insights,
                  personalized recommendations, and advanced financial
                  analytics.
                </p>

                <div className="flex flex-col sm:flex-row gap-6 justify-center">
                  <div className="relative">
                    <Button
                      onClick={handleUploadClick}
                      disabled={isUploading}
                      size="lg"
                      data-testid="upload-data-button"
                      // className="bg-[#FF5A48] hover:bg-[#FF5A48]/90 text-white px-8 py-4 text-lg font-medium rounded-sm h-14 transform transition-all duration-300 hover:scale-105"
                      className="group bg-[#FF5A48] hover:bg-[#FF5A48]/90 text-white px-6 py-4 text-lg font-normal rounded-sm h-13"
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Upload className="w-5 h-5 mr-3" />
                          Upload Bank Statement
                        </>
                      )}
                    </Button>
                  </div>

                  <Button
                    onClick={handleDemoLoad}
                    size="lg"
                    variant="outline"
                    className="ml-3 bg-zinc-900 hover:bg-zinc-800 text-white px-6 py-4 text-lg font-normal rounded-sm h-13"
                    data-testid="demo-button"
                  >
                    <Play className="w-5 h-5 mr-3" />
                    Try Live Demo
                  </Button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  style={{ display: "none" }}
                  onChange={handleFileSelect}
                  data-testid="hidden-file-input"
                />

                <p className="text-sm text-zinc-300 mt-8 animate-slide-up animate-delay-400">
                  Supports CSV files up to 10MB • Secure processing • Instant
                  insights
                </p>
              </div>
            </section>
          </motion.div>
        </motion.div>

        {/* Feature Preview Cards */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-black">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: <Brain className="w-8 h-8 text-[#FF5A48]" />,
                  title: "AI Analysis",
                  description:
                    "Advanced algorithms analyze your spending patterns and provide personalized insights.",
                },
                {
                  icon: <BarChart3 className="w-8 h-8 text-[#FF5A48]" />,
                  title: "Visual Reports",
                  description:
                    "Interactive charts and graphs make your financial data easy to understand.",
                },
                {
                  icon: <Target className="w-8 h-8 text-[#FF5A48]" />,
                  title: "Smart Recommendations",
                  description:
                    "Get actionable advice to optimize your finances and reach your goals faster.",
                },
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + index * 0.1, duration: 0.6 }}
                >
                  <Card className="relative bg-zinc-900/50 border-zinc-800 hover:border-[#FF5A48]/50 transition-all duration-500 transform hover:scale-105 group">
                    <CardContent className="p-8 text-center">
                      <div className="w-16 h-16 bg-[#FF5A48]/20 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-[#FF5A48]/30 transition-colors duration-300">
                        {feature.icon}
                      </div>
                      <h3 className="font-outlet text-xl text-white mb-4">
                        {feature.title}
                      </h3>
                      <p className="text-zinc-400 leading-relaxed">
                        {feature.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer - Schematic Style */}
        <Footer/>
      </div>
    );
  }

  // Show futuristic error state
  if (error && !(error instanceof StaleSessionError)) {
    return (
      <div className="min-h-screen bg-black pt-24 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="relative w-full max-w-md mx-4 bg-zinc-900/50 border-zinc-800">
            <CardContent className="pt-8 pb-8 text-center">
              <div className="w-24 h-24 flex items-center justify-center mx-auto mb-6">
                <img 
                  src={noInternetGif} 
                  alt="No Internet Connection" 
                  className="w-full h-full object-contain"
                />
              </div>
              <h2 className="font-outlet text-2xl mb-4 text-white">
                Connection Lost
              </h2>
              <p className="text-zinc-400 mb-6">
                Failed to load your financial analysis. Please check your
                connection and try again.
              </p>
              <Button
                onClick={() => refetch()}
                 className="bg-[#FF5A48] hover:bg-[#FF5A48]/80 text-white px-8 py-3 text-lg font-normal rounded-lg group"
              >
                <ArrowRight className="w-4 h-4 mr-2" />
                Retry Connection
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <DashboardLayout>
      {/* Hero Section */}
      <section className="relative pt-24 pb-12 bg-black">
        <div className="relative z-20 w-full">
          <div className="text-center mb-12">
            <motion.div
              variants={heroBadgeAnim.variants}
              initial={heroBadgeAnim.initial}
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              className="font-outfit relative inline-flex items-center px-4 py-2 bg-back backdrop-blur rounded-full text-sm font-medium text-white mb-6"
            >
              Live Financial Intelligence
              <BorderBeam
                width={270}
                height={50}
                duration={4}
                delay={0}
                colorFrom="#FF5A48"
                colorTo="#FF5A48"
                opacity={0.7}
                glowIntensity={10}
                borderThickness={2}
                beamBorderRadius={25}
                pauseOnHover={true}
              />
            </motion.div>
            <motion.div
              className="max-w-7xl mx-auto text-center"
              initial="hidden"
              animate="visible"
              variants={containerVariants}
            >
              <motion.div variants={itemVariants} className="mb-8">
                <div>
                  <h1 className="font-outfit text-4xl sm:text-5xl lg:text-6xl tracking-tight text-white mb-4">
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

                  <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-8">
                    Real-time AI analysis of your financial patterns, powered by
                    advanced machine learning
                  </p>

                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button
                      onClick={handleUploadClick}
                      disabled={isUploading}
                      size="lg"
                      data-testid="upload-new-data-button"
                      className="bg-[#FF5A48] hover:bg-[#FF5A48]/90 text-white px-12 py-4 text-lg font-normal rounded-sm h-13"
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 mr-2" />
                          Upload New Data
                        </>
                      )}
                    </Button>

                    <Button
                      onClick={() => handleNavigation("chat", "/chat")}
                      size="lg"
                      variant="outline"
                      className="bg-zinc-900 hover:bg-zinc-800 text-white px-14 py-4 text-lg font-normal rounded-sm h-13"
                    >
                      <MessageSquare className="w-4 h-4 mr-2" />
                      AI Chat Assistant
                    </Button>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    style={{ display: "none" }}
                    onChange={handleFileSelect}
                    data-testid="hidden-file-input-main"
                  />
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Analytics Overview Section */}
      <section className="w-full pb-8 mb-16">
          <motion.div
            variants={analyticsHeaderAnim.variants}
            initial={analyticsHeaderAnim.initial}
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <h2 className="font-outfit text-3xl sm:text-4xl text-foreground text-center mb-8">
              Financial Analytics
            </h2>
          </motion.div>

          <motion.div
            variants={statsCardsStagger.container.variants}
            initial={statsCardsStagger.container.initial}
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {/* Income Card */}
            <motion.div
              variants={statsCardsStagger.item.variants}
              className="relative group"
            >
              <Card className="relative bg-zinc-900/50 backdrop-blur border-zinc-800 hover:border-[#486CFF]/50 transition-all duration-500 transform hover:scale-105 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#486CFF]/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <CardContent className="relative p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-14 h-14 bg-[#486CFF]/20 rounded-xl flex items-center justify-center group-hover:bg-[#486CFF]/30 transition-colors duration-300">
                      <IndianRupee className="w-7 h-7 text-[#486CFF]" />
                      <p></p>
                    </div>
                    <div className="text-xs font-medium text-[#486CFF] bg-[#486CFF]/20 px-3 py-1 rounded-full">
                      Monthly
                    </div>
                  </div>
                  {isLoading ? (
                    <Skeleton className="h-10 w-32 mb-2 bg-zinc-800" />
                  ) : (
                    <h3
                      className="font-outfit text-3xl sm:text-4xl mb-2 text-white"
                      data-testid="monthly-income"
                    >
                      ₹{analysis?.monthlyIncome?.toLocaleString() || "0"}
                    </h3>
                  )}
                  <p className="text-sm text-zinc-400 font-medium">Income</p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Expenses Card */}
            <motion.div
              variants={statsCardsStagger.item.variants}
              className="relative group"
            >
              <Card className="relative bg-zinc-900/50 backdrop-blur border-zinc-800 hover:border-[#92FE9E]/50 transition-all duration-500 transform hover:scale-105 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#92FE9E]/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <CardContent className="relative p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-14 h-14 bg-[#92FE9E]/20 rounded-xl flex items-center justify-center group-hover:bg-[#92FE9E]/30 transition-colors duration-300">
                      <CreditCard className="w-7 h-7 text-[#92FE9E]" />
                    </div>
                    <div className="text-xs font-medium text-[#92FE9E] bg-[#92FE9E]/30 px-3 py-1 rounded-full">
                      Monthly
                    </div>
                  </div>
                  {isLoading ? (
                    <Skeleton className="h-10 w-32 mb-2 bg-[#92FE9E]" />
                  ) : (
                    <h3
                      className="font-outfit text-3xl sm:text-4xl mb-2 text-white"
                      data-testid="monthly-expenses"
                    >
                      ₹{analysis?.monthlyExpenses?.toLocaleString() || "0"}
                    </h3>
                  )}
                  <p className="text-sm text-zinc-400 font-medium">Expenses</p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Savings Card */}
            <motion.div
              variants={statsCardsStagger.item.variants}
              className="relative group"
            >
              <Card className="relative bg-zinc-900/50 backdrop-blur border-zinc-800 hover:border-[#FF5A48]/50 transition-all duration-500 transform hover:scale-105 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#FF5A48]/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <CardContent className="relative p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-14 h-14 bg-[#FF5A48]/20 rounded-xl flex items-center justify-center group-hover:bg-[#FF5A48]/30 transition-colors duration-300">
                      <PiggyBank className="w-7 h-7 text-[#FF5A48]" />
                    </div>
                    <div className="text-xs font-medium text-[#FF5A48] bg-[#FF5A48]/20 px-3 py-1 rounded-full">
                      Monthly
                    </div>
                  </div>
                  {isLoading ? (
                    <Skeleton className="h-10 w-32 mb-2 bg-zinc-800" />
                  ) : (
                    <h3
                      className="font-outfit text-3xl sm:text-4xl mb-2 text-white"
                      data-testid="monthly-savings"
                    >
                      ₹{analysis?.monthlySavings?.toLocaleString() || "0"}
                    </h3>
                  )}
                  <p className="text-sm text-zinc-400 font-medium">Savings</p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Savings Rate Card */}
            <motion.div
              variants={statsCardsStagger.item.variants}
              className="relative group"
            >
              <Card className="relative bg-zinc-900/50 backdrop-blur border-zinc-800 hover:border-[#FE92E5]/50 transition-all duration-500 transform hover:scale-105 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#FE92E5]/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <CardContent className="relative p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-14 h-14 bg-[#FE92E5]/20 rounded-xl flex items-center justify-center group-hover:bg-[#FE92E5]/30 transition-colors duration-300">
                      <TrendingUp className="w-7 h-7 text-[#FE92E5]" />
                    </div>
                    <div className="text-xs font-medium text-[#FE92E5] bg-[#FE92E5]/20 px-3 py-1 rounded-full">
                      Health
                    </div>
                  </div>
                  {isLoading ? (
                    <Skeleton className="h-10 w-20 mb-2 bg-zinc-800" />
                  ) : (
                    <h3
                      className="font-outfit text-3xl sm:text-4xl mb-2 text-white"
                      data-testid="financial-health"
                    >
                      {analysis?.monthlySavings && analysis?.monthlyIncome
                        ? `${Math.round((analysis.monthlySavings / analysis.monthlyIncome) * 100)}%`
                        : "0%"}
                    </h3>
                  )}
                  <p className="text-sm text-zinc-400 font-medium">
                    Savings Rate
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </section>

        {/* Interactive Charts Section */}
        <section className="mb-16">
          <motion.div
            ref={chartsHeaderAnim.ref}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={chartsHeaderAnim.variants}
          >
            <h2 className="font-outfit text-3xl sm:text-4xl text-foreground text-center mb-8">
              Visual Insights
            </h2>
          </motion.div>

          <motion.div
            ref={chartsStagger.container.ref}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={chartsStagger.container.variants}
            className="grid lg:grid-cols-2 gap-8"
          >
            {/* Expense Chart */}
            <motion.div
              variants={chartsStagger.item.variants}
              className="relative group"
            >
              <Card className="relative bg-zinc-900/50 backdrop-blur border-zinc-800 hover:border-[#FF5A48]/50 transition-all duration-500 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#FF5A48]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <CardHeader className="relative">
                  <CardTitle className="font-outlet font-normal text-white text-xl flex items-center">
                    <BarChart3 className="w-5 h-5 mr-3 text-[#FF5A48]" />
                    Expense Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent className="relative">
                  {isLoading ? (
                    <Skeleton className="h-64 w-full bg-zinc-800 rounded-lg" />
                  ) : (
                    <div className="h-64">
                      <ExpenseChart categories={analysis?.categories || {}} />
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Trend Chart */}
            <motion.div
              variants={chartsStagger.item.variants}
              className="relative group"
            >
              <Card className="relative bg-zinc-900/50 backdrop-blur border-zinc-800 hover:border-[#FF5A48]/50 transition-all duration-500 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#FF5A48]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <CardHeader className="relative">
                  <CardTitle className="font-outlet font-normal text-white text-xl flex items-center">
                    <TrendingUp className="w-5 h-5 mr-3 text-[#FF5A48]" />
                    Income vs Expenses
                  </CardTitle>
                </CardHeader>
                <CardContent className="relative">
                  {isLoading ? (
                    <Skeleton className="h-64 w-full bg-zinc-800 rounded-lg" />
                  ) : (
                    <div className="h-64">
                      <TrendChart
                        analysis={
                          analysis
                            ? {
                                monthlyIncome: analysis.monthlyIncome,
                                monthlyExpenses: analysis.monthlyExpenses,
                                monthlySavings: analysis.monthlySavings,
                              }
                            : undefined
                        }
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </section>

        {/* Smart Insights Section */}
        <section className="mb-16">
          <motion.div
            ref={insightsHeaderAnim.ref}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={insightsHeaderAnim.variants}
          >
            <h2 className="font-outfit text-3xl sm:text-4xl text-foreground text-center mb-8">
              AI Intelligence
            </h2>
          </motion.div>

          <motion.div
            ref={insightsCardAnim.ref}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={insightsCardAnim.variants}
            className="relative group"
          >
            <Card className="relative bg-zinc-900/50 backdrop-blur border-zinc-800  transition-all duration-500 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-[#FF5A48]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <CardHeader className="relative">
                <CardTitle className="font-outfit font-normal text-white text-2xl flex items-center justify-center">
                  <Brain className="w-6 h-6 mr-3 text-[#FF5A48]" />
                  Smart Financial Insights
                </CardTitle>
              </CardHeader>
              <CardContent className="relative">
                {isLoading ? (
                  <div className="space-y-6">
                    <Skeleton className="h-20 w-full bg-zinc-800 rounded-lg" />
                    <Skeleton className="h-20 w-full bg-zinc-800 rounded-lg" />
                    <Skeleton className="h-20 w-full bg-zinc-800 rounded-lg" />
                  </div>
                ) : (
                  <motion.div
                    ref={insightsContentStagger.container.ref}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    variants={insightsContentStagger.container.variants}
                    className="grid md:grid-cols-3 gap-8"
                  >
                    {/* Spending Pattern Insight */}
                    <motion.div
                      variants={insightsContentStagger.item.variants}
                      className="relative group/card"
                    >
                      <div className="p-6 rounded-xl bg-zinc-800/50 border border-zinc-700 hover:border-[#FF5A48]/50 transition-all duration-300 transform hover:scale-105">
                        <div className="flex items-center mb-4">
                          <div className="w-12 h-12 bg-[#FF5A48]/20 rounded-full flex items-center justify-center group-hover/card:bg-[#FF5A48]/30 transition-colors duration-300">
                            <Lightbulb className="w-6 h-6 text-[#FF5A48]" />
                          </div>
                          <h4 className="font-outlet text-lg text-white ml-4">
                            Spending Pattern
                          </h4>
                        </div>
                        <p className="text-zinc-300 leading-relaxed">
                          {analysis?.categories &&
                          Object.keys(analysis.categories).length > 0
                            ? `Your largest expense category is ${Object.entries(analysis.categories).reduce((a, b) => (a[1] > b[1] ? a : b))[0]} at ₹${Object.entries(
                                analysis.categories,
                              )
                                .reduce((a, b) => (a[1] > b[1] ? a : b))[1]
                                .toLocaleString()}`
                            : "Upload data to unlock personalized spending insights"}
                        </p>
                      </div>
                    </motion.div>

                    {/* Savings Goal Insight */}
                    <motion.div
                      variants={insightsContentStagger.item.variants}
                      className="relative group/card"
                    >
                      <div className="p-6 rounded-xl bg-zinc-800/50 border border-zinc-700 hover:border-green-400/50 transition-all duration-300 transform hover:scale-105">
                        <div className="flex items-center mb-4">
                          <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center group-hover/card:bg-green-500/30 transition-colors duration-300">
                            <CheckCircle className="w-6 h-6 text-green-400" />
                          </div>
                          <h4 className="font-outlet text-lg text-white ml-4">
                            Savings Progress
                          </h4>
                        </div>
                        <p className="text-zinc-300 leading-relaxed">
                          {analysis?.monthlySavings &&
                          analysis.monthlySavings > 0
                            ? `Excellent! You're saving ₹${analysis.monthlySavings.toLocaleString()} monthly. Keep up the great work!`
                            : "Consider setting up an automated savings plan to build wealth over time"}
                        </p>
                      </div>
                    </motion.div>

                    {/* AI Recommendation */}
                    <motion.div
                      variants={insightsContentStagger.item.variants}
                      className="relative group/card"
                    >
                      <div className="p-6 rounded-xl bg-zinc-800/50 border border-zinc-700 hover:border-blue-400/50 transition-all duration-300 transform hover:scale-105">
                        <div className="flex items-center mb-4">
                          <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center group-hover/card:bg-blue-500/30 transition-colors duration-300">
                            <Target className="w-6 h-6 text-blue-400" />
                          </div>
                          <h4 className="font-outlet text-lg text-white ml-4">
                            AI Recommendation
                          </h4>
                        </div>
                        <p className="text-zinc-300 leading-relaxed">
                          {analysis?.monthlyExpenses && analysis.monthlyIncome
                            ? analysis.monthlyExpenses >
                              analysis.monthlyIncome * 0.8
                              ? "Consider optimizing discretionary spending to increase your savings rate"
                              : "Your spending is well-balanced! Focus on investment opportunities to grow wealth"
                            : "Upload your financial data to receive personalized AI-powered recommendations"}
                        </p>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </section>

        {/* Footer - Schematic Style */}
        <Footer/>
      </DashboardLayout>
    </div>
  );
}
