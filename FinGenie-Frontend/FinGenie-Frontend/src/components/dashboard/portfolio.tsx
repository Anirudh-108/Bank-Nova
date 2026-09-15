import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Typewriter from "typewriter-effect";
import { useAppContext } from "../../App";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Badge } from "../../components/ui/badge";
import { Progress } from "../../components/ui/progress";
import { ScrollArea } from "../../components/ui/scroll-area";
import {
  Briefcase,
  Wallet,
  PiggyBank,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  IndianRupee,
  ArrowRight,
  Brain,
} from "lucide-react";
import Footer from "../../pages/footer";
import useScrollAnimation from "../../hooks/useScrollAnimation";
import { Button } from "../ui/button";
import { useLocationWithScrollTop } from "../../hooks/useLocationWithScrollTop";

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

// Mock data for demonstration
const mockPortfolioData = {
  totalInvestments: 186750.42,
  totalGrowth: 12.6,
  allocation: {
    stocks: 65,
    bonds: 20,
    cash: 10,
    alternatives: 5,
  },
  investments: [
    {
      id: 1,
      name: "Tech Growth Fund",
      ticker: "TGFX",
      category: "Stocks",
      value: 42500.25,
      allocation: 22.8,
      change: 18.5,
      changeValue: 6632.52,
      risk: "High",
    },
    {
      id: 2,
      name: "S&P 500 Index",
      ticker: "SPY",
      category: "Stocks",
      value: 38250.65,
      allocation: 20.5,
      change: 9.2,
      changeValue: 3222.28,
      risk: "Medium",
    },
    {
      id: 3,
      name: "Corporate Bond Fund",
      ticker: "CBFX",
      category: "Bonds",
      value: 28000.0,
      allocation: 15.0,
      change: 3.8,
      changeValue: 1025.64,
      risk: "Low",
    },
    {
      id: 4,
      name: "Global Real Estate",
      ticker: "GREX",
      category: "Alternatives",
      value: 9325.1,
      allocation: 5.0,
      change: -2.3,
      changeValue: -219.82,
      risk: "Medium-High",
    },
    {
      id: 5,
      name: "Government Bonds",
      ticker: "GOVT",
      category: "Bonds",
      value: 9350.42,
      allocation: 5.0,
      change: 1.6,
      changeValue: 147.64,
      risk: "Low",
    },
    {
      id: 6,
      name: "High-Yield Savings",
      ticker: "CASH",
      category: "Cash",
      value: 18600.0,
      allocation: 10.0,
      change: 2.5,
      changeValue: 455.88,
      risk: "Very Low",
    },
    {
      id: 7,
      name: "Emerging Markets",
      ticker: "EMKT",
      category: "Stocks",
      value: 40724.0,
      allocation: 21.8,
      change: 7.9,
      changeValue: 2985.75,
      risk: "High",
    },
  ],
  goalProgress: {
    retirement: 58,
    homeDownPayment: 75,
    emergencyFund: 100,
    collegeFund: 42,
  },
  recentActivity: [
    {
      id: 1,
      type: "Dividend",
      security: "SPY",
      amount: 124.56,
      date: "2025-09-22T14:30:00",
    },
    {
      id: 2,
      type: "Buy",
      security: "TGFX",
      amount: 1000.0,
      date: "2025-09-20T09:15:00",
      shares: 5.23,
    },
    {
      id: 3,
      type: "Deposit",
      security: "CASH",
      amount: 2500.0,
      date: "2025-09-18T08:00:00",
    },
    {
      id: 4,
      type: "Sell",
      security: "GREX",
      amount: 1750.5,
      date: "2025-09-15T13:45:00",
      shares: 12.5,
    },
    {
      id: 5,
      type: "Dividend",
      security: "CBFX",
      amount: 85.32,
      date: "2025-09-10T10:30:00",
    },
  ],
};

export function Portfolio() {
  const [activeInvestmentTab, setActiveInvestmentTab] = useState("all");
  const ctaAnim = useScrollAnimation({ animationType: "slideUp" });
  const [, setLocation] = useLocationWithScrollTop();
  const { setCurrentSection } = useAppContext();

  // Set the current section to portfolio when component mounts
  useEffect(() => {
    setCurrentSection("portfolio");
  }, [setCurrentSection]);

  // Filter investments based on active tab
  const filteredInvestments = mockPortfolioData.investments.filter(
    (investment) => {
      if (activeInvestmentTab === "all") return true;
      return (
        investment.category.toLowerCase() === activeInvestmentTab.toLowerCase()
      );
    }
  );

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6 pb-10"
        >
          <motion.div
            className="max-w-7xl mx-auto text-left"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
          >
            <motion.div variants={itemVariants} className="mb-6 mt-2">
              <div>
                <h1 className="font-outfit text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white mb-3 flex flex-wrap items-center">
                  <span className="mr-2">Your Investment</span>
                  <span className="text-[#FF5A48]">
                    <Typewriter
                      options={{
                        strings: ["Portfolio", "Suite", "Tracker", "Vault"],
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
                  Intelligent portfolio analysis in real time—powered by machine
                  learning to uncover trends and opportunities.
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* Portfolio Overview */}
          <motion.div variants={itemVariants}>
            <Card className="bg-black border-zinc-700 overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex font-normal font-outfit items-center text-zinc-100">
                  <Briefcase className="mr-2 h-5 w-5 text-[#FF5A48]" />
                  Portfolio Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-8">
                  {/* Total Investments */}
                  <div className="flex flex-col space-y-2 flex-1">
                    <p className="text-sm text-zinc-400">Total Investments</p>
                    <div className="flex items-baseline">
                      <span className="text-2xl font-bold font-outfit text-white">
                        ₹{mockPortfolioData.totalInvestments.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center text-xs">
                      {mockPortfolioData.totalGrowth >= 0 ? (
                        <>
                          <ArrowUpRight className="h-3 w-3 text-green-500 mr-1" />
                          <span className="text-green-500">
                            {mockPortfolioData.totalGrowth}% growth
                          </span>
                        </>
                      ) : (
                        <>
                          <ArrowDownRight className="h-3 w-3 text-red-500 mr-1" />
                          <span className="text-red-500">
                            {Math.abs(mockPortfolioData.totalGrowth)}% loss
                          </span>
                        </>
                      )}
                      <span className="text-zinc-500 ml-1">this year</span>
                    </div>
                  </div>

                  {/* Vertical Divider */}
                  <div className="h-20 w-px bg-zinc-700"></div>

                  {/* Risk Level */}
                  <div className="flex flex-col space-y-2 flex-1">
                    <p className="text-sm text-zinc-400">Risk Level</p>
                    <div className="flex items-center space-x-2">
                      <div className="w-full bg-zinc-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-green-500 to-[#FF5A48] h-2 rounded-full"
                          style={{ width: "60%" }}
                        ></div>
                      </div>
                      <span className="text-xs text-zinc-300 whitespace-nowrap">Moderate</span>
                    </div>
                    <p className="text-xs text-zinc-500">
                      Balanced risk with growth potential
                    </p>
                  </div>

                  {/* Vertical Divider */}
                  <div className="h-20 w-px bg-zinc-700"></div>

                  {/* Asset Allocation */}
                  <div className="flex flex-col space-y-3 flex-1">
                    <p className="text-sm text-zinc-400">Asset Allocation</p>
                    <div className="flex items-center justify-between gap-4">
                      {/* Stocks */}
                      <div className="flex flex-col items-center space-y-2">
                        <div className="relative w-16 h-16">
                          <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                            {/* Background circle */}
                            <path
                              className="text-zinc-700"
                              stroke="currentColor"
                              strokeWidth="3"
                              fill="transparent"
                              d="M18 2.0845
                                 a 15.9155 15.9155 0 0 1 0 31.831
                                 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                            {/* Progress circle */}
                            <path
                              className="text-[#FF5A48]"
                              stroke="currentColor"
                              strokeWidth="3"
                              strokeLinecap="round"
                              fill="transparent"
                              strokeDasharray={`${mockPortfolioData.allocation.stocks}, 100`}
                              d="M18 2.0845
                                 a 15.9155 15.9155 0 0 1 0 31.831
                                 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-xs font-bold text-zinc-100">
                              {mockPortfolioData.allocation.stocks}%
                            </span>
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-xs font-medium text-zinc-100">Stocks</div>
                        </div>
                      </div>

                      {/* Bonds */}
                      <div className="flex flex-col items-center space-y-2">
                        <div className="relative w-16 h-16">
                          <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                            {/* Background circle */}
                            <path
                              className="text-zinc-700"
                              stroke="currentColor"
                              strokeWidth="3"
                              fill="transparent"
                              d="M18 2.0845
                                 a 15.9155 15.9155 0 0 1 0 31.831
                                 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                            {/* Progress circle */}
                            <path
                              className="text-blue-500"
                              stroke="currentColor"
                              strokeWidth="3"
                              strokeLinecap="round"
                              fill="transparent"
                              strokeDasharray={`${mockPortfolioData.allocation.bonds}, 100`}
                              d="M18 2.0845
                                 a 15.9155 15.9155 0 0 1 0 31.831
                                 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-xs font-bold text-zinc-100">
                              {mockPortfolioData.allocation.bonds}%
                            </span>
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-xs font-medium text-zinc-100">Bonds</div>
                        </div>
                      </div>

                      {/* Cash */}
                      <div className="flex flex-col items-center space-y-2">
                        <div className="relative w-16 h-16">
                          <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                            {/* Background circle */}
                            <path
                              className="text-zinc-700"
                              stroke="currentColor"
                              strokeWidth="3"
                              fill="transparent"
                              d="M18 2.0845
                                 a 15.9155 15.9155 0 0 1 0 31.831
                                 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                            {/* Progress circle */}
                            <path
                              className="text-green-500"
                              stroke="currentColor"
                              strokeWidth="3"
                              strokeLinecap="round"
                              fill="transparent"
                              strokeDasharray={`${mockPortfolioData.allocation.cash}, 100`}
                              d="M18 2.0845
                                 a 15.9155 15.9155 0 0 1 0 31.831
                                 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-xs font-bold text-zinc-100">
                              {mockPortfolioData.allocation.cash}%
                            </span>
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-xs font-medium text-zinc-100">Cash</div>
                        </div>
                      </div>

                      {/* Alternatives */}
                      <div className="flex flex-col items-center space-y-2">
                        <div className="relative w-16 h-16">
                          <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                            {/* Background circle */}
                            <path
                              className="text-zinc-700"
                              stroke="currentColor"
                              strokeWidth="3"
                              fill="transparent"
                              d="M18 2.0845
                                 a 15.9155 15.9155 0 0 1 0 31.831
                                 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                            {/* Progress circle */}
                            <path
                              className="text-purple-500"
                              stroke="currentColor"
                              strokeWidth="3"
                              strokeLinecap="round"
                              fill="transparent"
                              strokeDasharray={`${mockPortfolioData.allocation.alternatives}, 100`}
                              d="M18 2.0845
                                 a 15.9155 15.9155 0 0 1 0 31.831
                                 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-xs font-bold text-zinc-100">
                              {mockPortfolioData.allocation.alternatives}%
                            </span>
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-xs font-medium text-zinc-100">Alt</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Investments */}
          <motion.div variants={itemVariants}>
            <Card className="bg-black border-zinc-700">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex font-normal font-outfit items-center justify-between text-zinc-100">
                  <div className="flex items-center">
                    <Wallet className="mr-2 h-5 w-5 text-[#FF5A48]" />
                    Holdings
                  </div>
                  <Tabs
                    defaultValue="all"
                    className="w-auto"
                    value={activeInvestmentTab}
                    onValueChange={setActiveInvestmentTab}
                  >
                    <TabsList className="bg-zinc-900">
                      <TabsTrigger
                        value="all"
                        className="data-[state=active]:bg-zinc-900 data-[state=active]:text-[#FF5A48] data-[state=active]:shadow-none"
                      >
                        All
                      </TabsTrigger>
                      <TabsTrigger
                        value="stocks"
                        className="data-[state=active]:bg-zinc-900 data-[state=active]:text-[#FF5A48] data-[state=active]:shadow-none"
                      >
                        Stocks
                      </TabsTrigger>
                      <TabsTrigger
                        value="bonds"
                        className="data-[state=active]:bg-zinc-900 data-[state=active]:text-[#FF5A48] data-[state=active]:shadow-none"
                      >
                        Bonds
                      </TabsTrigger>
                      <TabsTrigger
                        value="cash"
                        className="data-[state=active]:bg-zinc-900 data-[state=active]:text-[#FF5A48] data-[state=active]:shadow-none"
                      >
                        Cash
                      </TabsTrigger>
                      <TabsTrigger
                        value="alternatives"
                        className="data-[state=active]:bg-zinc-900 data-[state=active]:text-[#FF5A48] data-[state=active]:shadow-none"
                      >
                        Alt
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px]">
                  <div className="space-y-4">
                    <div className="grid grid-cols-12 text-sm text-zinc-400 px-4 py-2 border-b border-zinc-700">
                      <div className="col-span-4">Name</div>
                      <div className="col-span-2 text-right">Value</div>
                      <div className="col-span-2 text-right">Allocation</div>
                      <div className="col-span-2 text-right">Change</div>
                      <div className="col-span-2 text-right">Risk</div>
                    </div>
                    {filteredInvestments.map((investment) => (
                      <div
                        key={investment.id}
                        className="grid grid-cols-12 items-center px-4 py-3 rounded-lg bg-zinc-950 border border-zinc-700 hover:border-zinc-600 transition-colors"
                      >
                        <div className="col-span-4">
                          <div className="flex flex-col">
                            <span className="font-medium text-zinc-100">
                              {investment.name}
                            </span>
                            <span className="text-xs text-zinc-500">
                              {investment.ticker} • {investment.category}
                            </span>
                          </div>
                        </div>
                        <div className="col-span-2 text-right">
                          <span className="font-medium text-zinc-100">
                            ₹{investment.value.toLocaleString()}
                          </span>
                        </div>
                        <div className="col-span-2 text-right">
                          <span className="text-zinc-300">
                            {investment.allocation}%
                          </span>
                        </div>
                        <div className="col-span-2 text-right">
                          <span
                            className={
                              investment.change >= 0
                                ? "text-green-500"
                                : "text-red-500"
                            }
                          >
                            {investment.change >= 0 ? "+" : ""}
                            {investment.change}%
                          </span>
                        </div>
                        <div className="col-span-2 text-right">
                          <Badge
                            variant="outline"
                            className={`
                          ${
                            investment.risk === "Very Low" &&
                            "bg-green-950/30 text-green-400 border-green-900"
                          }
                          ${
                            investment.risk === "Low" &&
                            "bg-blue-950/30 text-blue-400 border-blue-900"
                          }
                          ${
                            investment.risk === "Medium" &&
                            "bg-yellow-950/30 text-yellow-400 border-yellow-900"
                          }
                          ${
                            investment.risk === "Medium-High" &&
                            "bg-orange-950/30 text-orange-400 border-orange-900"
                          }
                          ${
                            investment.risk === "High" &&
                            "bg-red-950/30 text-red-400 border-red-900"
                          }
                        `}
                          >
                            {investment.risk}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </motion.div>

          {/* Bottom Section - Financial Goals and Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Financial Goals */}
            <motion.div variants={itemVariants}>
              <Card className="bg-black border-zinc-700">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex font-outfit font-normal items-center text-zinc-100">
                    <PiggyBank className="mr-2 h-5 w-5 text-[#FF5A48]" />
                    Financial Goals
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-zinc-300">
                          Retirement Fund
                        </span>
                        <span className="text-sm text-zinc-400">
                          {mockPortfolioData.goalProgress.retirement}%
                        </span>
                      </div>
                      <Progress
                        value={mockPortfolioData.goalProgress.retirement}
                        className="h-2 bg-zinc-700"
                      >
                        <div className="bg-[#FF5A48] h-full" />
                      </Progress>
                      <div className="flex justify-between text-xs text-zinc-500">
                        <span>₹125,000 of ₹215,000</span>
                        <span>Target: 2045</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-zinc-300">
                          Home Down Payment
                        </span>
                        <span className="text-sm text-zinc-400">
                          {mockPortfolioData.goalProgress.homeDownPayment}%
                        </span>
                      </div>
                      <Progress
                        value={mockPortfolioData.goalProgress.homeDownPayment}
                        className="h-2 bg-zinc-700"
                      >
                        <div className="bg-blue-500 h-full" />
                      </Progress>
                      <div className="flex justify-between text-xs text-zinc-500">
                        <span>₹45,000 of ₹60,000</span>
                        <span>Target: 2026</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-zinc-300">
                          Emergency Fund
                        </span>
                        <span className="text-sm text-zinc-400">
                          {mockPortfolioData.goalProgress.emergencyFund}%
                        </span>
                      </div>
                      <Progress
                        value={mockPortfolioData.goalProgress.emergencyFund}
                        className="h-2 bg-zinc-700"
                      >
                        <div className="bg-green-500 h-full" />
                      </Progress>
                      <div className="flex justify-between text-xs text-zinc-500">
                        <span>₹15,000 of ₹15,000</span>
                        <span>Complete!</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-zinc-300">
                          College Fund
                        </span>
                        <span className="text-sm text-zinc-400">
                          {mockPortfolioData.goalProgress.collegeFund}%
                        </span>
                      </div>
                      <Progress
                        value={mockPortfolioData.goalProgress.collegeFund}
                        className="h-2 bg-zinc-700"
                      >
                        <div className="bg-purple-500 h-full" />
                      </Progress>
                      <div className="flex justify-between text-xs text-zinc-500">
                        <span>₹21,000 of ₹50,000</span>
                        <span>Target: 2030</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Recent Activity */}
            <motion.div variants={itemVariants}>
              <Card className="bg-black border-zinc-700">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex font-outfit font-normal items-center text-zinc-100">
                    <BarChart3 className="mr-2 h-5 w-5 text-[#FF5A48]" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-3">
                      {mockPortfolioData.recentActivity.map((activity) => (
                        <div
                          key={activity.id}
                          className="p-3 rounded-lg bg-zinc-950 border border-zinc-700 hover:border-zinc-600 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div
                                className={`
                            rounded-full p-2 flex items-center justify-center
                            ${
                              activity.type === "Buy"
                                ? "bg-green-500/10 text-green-500"
                                : activity.type === "Sell"
                                ? "bg-red-500/10 text-red-500"
                                : activity.type === "Dividend"
                                ? "bg-blue-500/10 text-blue-500"
                                : "bg-purple-500/10 text-purple-500"
                            }
                          `}
                              >
                                {activity.type === "Buy" ? (
                                  <ArrowUpRight className="h-4 w-4" />
                                ) : activity.type === "Sell" ? (
                                  <ArrowDownRight className="h-4 w-4" />
                                ) : activity.type === "Dividend" ? (
                                  <IndianRupee className="h-4 w-4" />
                                ) : (
                                  <Wallet className="h-4 w-4" />
                                )}
                              </div>
                              <div>
                                <div className="flex items-center">
                                  <p className="font-medium text-zinc-100">
                                    {activity.type}
                                  </p>
                                  {activity.shares && (
                                    <span className="text-xs text-zinc-400 ml-2">
                                      ({activity.shares} shares)
                                    </span>
                                  )}
                                </div>
                                <div className="text-xs text-zinc-400 flex items-center">
                                  <span>{activity.security}</span>
                                  <span className="mx-1">•</span>
                                  <span>
                                    {new Date(
                                      activity.date
                                    ).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <p
                                className={`font-medium ${
                                  activity.type === "Sell" ||
                                  activity.type === "Dividend" ||
                                  activity.type === "Deposit"
                                    ? "text-green-500"
                                    : "text-zinc-100"
                                }`}
                              >
                                {activity.type === "Sell" ||
                                activity.type === "Dividend" ||
                                activity.type === "Deposit"
                                  ? "+"
                                  : "-"}
                                ₹{activity.amount.toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </motion.div>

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
              Ready to optimize your investment strategy?
            </h2>
            <p className="text-xl text-zinc-400 mb-8">
              AskFin can analyze your portfolio, highlight growth opportunities,
              and guide smarter investment decisions—powered by AI.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={()=>setLocation("/chat")}
                className="h-13 bg-[#FF5A48] hover:bg-white hover:text-black text-white px-8 py-3 text-lg font-normal rounded-m"
                data-testid="final-demo-button"
              >
                {/* AskFin: Analyze My Portfolio */}
                Launch AskFin Intelligence
                <ArrowUpRight className="mr-2 h-5 w-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={()=>setLocation("/insights")}
                className="group bg-zinc-900 hover:bg-zinc-800 h-13 px-8 py-3 text-lg font-normal rounded-m border-border"
                data-testid="final-start-button"
              >
                Explore Investment Insights
                <span className="transform text-2xl font-bold transition-transform duration-300 ease-in-out group-hover:translate-x-1">
                  <ArrowRight className="w-5 h-5 ml-2" />
                </span>
              </Button>
            </div>
          </div>
        </motion.section>
      </div>

      {/* Footer Component */}
      <Footer />
    </>
  );
}
