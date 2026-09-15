import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAppContext } from "../../App";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import Typewriter from "typewriter-effect";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import { ScrollArea } from "../../components/ui/scroll-area";
import {
  LineChart,
  TrendingUp,
  Brain,
  AlertCircle,
  Lightbulb,
  BarChart3,
  PieChart,
  Target,
  RefreshCw,
  Calendar as CalendarIcon,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  BrainCircuit,
  ArrowLeft,
} from "lucide-react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import Footer from "../../pages/footer";
import useScrollAnimation from "../../hooks/useScrollAnimation";
import { useLocationWithScrollTop } from "../../hooks/useLocationWithScrollTop";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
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
const mockInsightsData = {
  predictiveTrends: {
    months: ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"],
    income: [5200, 5300, 5400, 5500, 5600, 5700],
    expenses: [4100, 4250, 4400, 4200, 4300, 4150],
    savings: [1100, 1050, 1000, 1300, 1300, 1550],
  },
  categoryInsights: [
    {
      category: "Food & Dining",
      monthlyAvg: 650,
      trend: "increasing",
      percentChange: 12.5,
      recommendation: "Consider meal prepping to reduce restaurant expenses.",
    },
    {
      category: "Transportation",
      monthlyAvg: 350,
      trend: "stable",
      percentChange: 2.1,
      recommendation: "Your transportation costs are well managed.",
    },
    {
      category: "Shopping",
      monthlyAvg: 420,
      trend: "decreasing",
      percentChange: -8.3,
      recommendation: "Great progress on reducing shopping expenses!",
    },
    {
      category: "Utilities",
      monthlyAvg: 230,
      trend: "increasing",
      percentChange: 15.2,
      recommendation: "Energy costs are rising. Consider efficiency upgrades.",
    },
    {
      category: "Entertainment",
      monthlyAvg: 280,
      trend: "decreasing",
      percentChange: -5.7,
      recommendation: "Good balance of entertainment while reducing costs.",
    },
  ],
  financialHealth: {
    savingsRate: 21,
    debtToIncome: 28,
    emergencyFund: 4.5, // months
    creditUtilization: 15,
    investments: 18, // percent of income
    overallScore: 82,
  },
  smartAlerts: [
    {
      type: "warning",
      title: "Unusual Spending Detected",
      description:
        "Your entertainment spending was 35% higher than your 3-month average.",
      date: "2025-09-23T14:30:00",
      severity: "medium",
    },
    {
      type: "tip",
      title: "Savings Opportunity",
      description:
        "Based on your cash flow, you could increase your investments by ₹250/month.",
      date: "2025-09-22T09:15:00",
      severity: "low",
    },
    {
      type: "alert",
      title: "Subscription Renewal Soon",
      description:
        "Your annual premium subscription (₹199) will renew in 5 days.",
      date: "2025-09-21T08:00:00",
      severity: "medium",
    },
    {
      type: "achievement",
      title: "Savings Goal Milestone",
      description: "You've reached 75% of your emergency fund target!",
      date: "2025-09-20T18:45:00",
      severity: "low",
    },
  ],
  recommendations: [
    {
      id: 1,
      title: "Optimize Subscriptions",
      description:
        "You have 8 active subscriptions totaling ₹96.45/month. Consider consolidating or eliminating unused services.",
      impact: "high",
      difficulty: "low",
      savingPotential: "₹45/month",
    },
    {
      id: 2,
      title: "Increase Retirement Contributions",
      description:
        "Increasing your 401(k) contributions by 2% would reduce taxable income while building long-term wealth.",
      impact: "high",
      difficulty: "medium",
      savingPotential: "Tax savings + growth",
    },
    {
      id: 3,
      title: "Refinance Mortgage",
      description:
        "Current rates are 0.75% lower than your existing mortgage. Refinancing could save significantly.",
      impact: "high",
      difficulty: "high",
      savingPotential: "₹320/month",
    },
    {
      id: 4,
      title: "Switch Grocery Stores",
      description:
        "Based on your location, shopping at Market Fresh could save 12% compared to your current store.",
      impact: "medium",
      difficulty: "low",
      savingPotential: "₹85/month",
    },
  ],
};

export function Insights() {
  const [activeTab, setActiveTab] = useState("trends");
  const ctaAnim = useScrollAnimation({ animationType: "slideUp" });
  const [, setLocation] = useLocationWithScrollTop();
  const { setCurrentSection } = useAppContext();

  // Set the current section to insights when component mounts
  useEffect(() => {
    setCurrentSection("insights");
  }, [setCurrentSection]);

  // Chart options
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index" as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: "top" as const,
        align: "end" as const,
        labels: {
          boxWidth: 10,
          usePointStyle: true,
          pointStyle: "circle",
          color: "#E4E4E7",
        },
      },
      tooltip: {
        backgroundColor: "rgba(24, 24, 27, 0.9)",
        borderColor: "rgb(63, 63, 70)",
        borderWidth: 1,
        padding: 10,
        bodyFont: {
          size: 12,
        },
        titleFont: {
          size: 14,
          weight: "bold" as const,
        },
        callbacks: {
          label: function (context: any) {
            return `${context.dataset.label}: ₹${context.raw}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
          drawBorder: false,
        },
        ticks: {
          color: "#A1A1AA",
        },
      },
      y: {
        grid: {
          color: "rgba(63, 63, 70, 0.5)",
          drawBorder: false,
        },
        ticks: {
          color: "#A1A1AA",
          callback: function (value: any) {
            return "₹" + value;
          },
        },
        border: {
          dash: [4, 4],
        },
      },
    },
  };

  const trendData = {
    labels: mockInsightsData.predictiveTrends.months,
    datasets: [
      {
        label: "Income",
        data: mockInsightsData.predictiveTrends.income,
        borderColor: "#FF5A48",
        backgroundColor: "rgba(255, 90, 72, 0.1)",
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "#FF5A48",
        pointBorderColor: "#FF5A48",
        pointRadius: 4,
      },
      {
        label: "Expenses",
        data: mockInsightsData.predictiveTrends.expenses,
        borderColor: "#71717A",
        backgroundColor: "rgba(113, 113, 122, 0.1)",
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "#71717A",
        pointBorderColor: "#71717A",
        pointRadius: 4,
      },
      {
        label: "Savings",
        data: mockInsightsData.predictiveTrends.savings,
        borderColor: "#22C55E",
        backgroundColor: "rgba(34, 197, 94, 0.1)",
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "#22C55E",
        pointBorderColor: "#22C55E",
        pointRadius: 4,
      },
    ],
  };

  // Health score color based on value
  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  // Trend arrow based on direction
  const getTrendArrow = (trend: string, percentChange: number) => {
    if (trend === "increasing") {
      return percentChange > 0 ? (
        <ArrowUpRight
          className={`h-3 w-3 ${
            percentChange > 0 ? "text-red-500" : "text-green-500"
          } ml-1`}
        />
      ) : (
        <ArrowDownRight
          className={`h-3 w-3 ${
            percentChange > 0 ? "text-red-500" : "text-green-500"
          } ml-1`}
        />
      );
    } else if (trend === "decreasing") {
      return percentChange < 0 ? (
        <ArrowDownRight
          className={`h-3 w-3 ${
            percentChange < 0 ? "text-green-500" : "text-red-500"
          } ml-1`}
        />
      ) : (
        <ArrowUpRight
          className={`h-3 w-3 ${
            percentChange < 0 ? "text-green-500" : "text-red-500"
          } ml-1`}
        />
      );
    }
    return null;
  };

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
                  <span className="mr-2">Your Financial</span>
                  <span className="text-[#FF5A48]">
                    <Typewriter
                      options={{
                        strings: [
                          "Insights",
                          "Snapshot",
                          "Overview",
                          "Highlights",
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
                  Advanced machine learning uncovers patterns in your financial
                  activity—delivering insights that evolve with you.
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* Tabs Navigation */}
          <motion.div variants={itemVariants}>
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 w-full bg-zinc-950">
                <TabsTrigger
                  value="trends"
                  className="data-[state=active]:text-[#FF5A48] data-[state=active]:bg-inherit"
                >
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Predictive Trends
                </TabsTrigger>
                <TabsTrigger
                  value="health"
                  className="data-[state=active]:text-[#FF5A48] data-[state=active]:bg-inherit"
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Financial Health
                </TabsTrigger>
                <TabsTrigger
                  value="alerts"
                  className="data-[state=active]:text-[#FF5A48] data-[state=active]:bg-inherit"
                >
                  <AlertCircle className="w-4 h-4 mr-2" />
                  Smart Alerts
                </TabsTrigger>
                <TabsTrigger
                  value="recommendations"
                  className="data-[state=active]:text-[#FF5A48] data-[state=active]:bg-inherit"
                >
                  <Lightbulb className="w-4 h-4 mr-2" />
                  Recommendations
                </TabsTrigger>
              </TabsList>

              {/* Trends Tab Content */}
              <TabsContent value="trends" className="mt-6">
                <div className="grid grid-cols-1 gap-6">
                  {/* Predictive Chart */}
                  <Card className="bg-black border-zinc-700">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex font-normal font-outfit items-center text-zinc-100">
                        <LineChart className="mr-2 h-5 w-5 text-[#FF5A48]" />
                        Financial Forecast (Next 6 Months)
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[350px]">
                        <Line data={trendData} options={chartOptions} />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Category Insights */}
                  <Card className="bg-black border-zinc-700">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex font-normal font-outfit items-center text-zinc-100">
                        <PieChart className="mr-2 h-5 w-5 text-[#FF5A48]" />
                        Category Analysis & Recommendations
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[250px]">
                        <div className="space-y-4">
                          {mockInsightsData.categoryInsights.map(
                            (category, index) => (
                              <div
                                key={index}
                                className="p-4 rounded-lg bg-zinc-950 border border-zinc-700"
                              >
                                <div className="flex justify-between items-start mb-2">
                                  <div>
                                    <h3 className="text-zinc-100 font-medium">
                                      {category.category}
                                    </h3>
                                    <div className="flex items-center text-sm">
                                      <span className="text-zinc-400">
                                        Monthly Avg: ₹{category.monthlyAvg}
                                      </span>
                                      <span
                                        className={`ml-2 flex items-center text-xs ${
                                          category.trend === "increasing" &&
                                          category.percentChange > 0
                                            ? "text-red-500"
                                            : category.trend === "decreasing" &&
                                              category.percentChange < 0
                                            ? "text-green-500"
                                            : "text-yellow-500"
                                        }`}
                                      >
                                        {category.percentChange > 0 ? "+" : ""}
                                        {category.percentChange}%
                                        {getTrendArrow(
                                          category.trend,
                                          category.percentChange
                                        )}
                                      </span>
                                    </div>
                                  </div>
                                  <Badge
                                    variant="outline"
                                    className={`
                                ${
                                  category.trend === "increasing" &&
                                  category.percentChange > 0
                                    ? "bg-red-950/30 text-red-400 border-red-900"
                                    : category.trend === "decreasing" &&
                                      category.percentChange < 0
                                    ? "bg-green-950/30 text-green-400 border-green-900"
                                    : "bg-yellow-950/30 text-yellow-400 border-yellow-900"
                                }
                              `}
                                  >
                                    {category.trend}
                                  </Badge>
                                </div>
                                <p className="text-sm text-zinc-400 mt-2">
                                  <Lightbulb className="inline-block h-3 w-3 text-[#FF5A48] mr-1" />
                                  {category.recommendation}
                                </p>
                              </div>
                            )
                          )}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Financial Health Tab Content */}
              <TabsContent value="health" className="mt-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Overall Score */}
                  <Card className="bg-black border-zinc-700 md:col-span-3">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex font-normal font-outfit items-center text-zinc-100">
                        <Target className="mr-2 h-5 w-5 text-[#FF5A48]" />
                        Financial Health Score
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center py-8">
                      <div className="relative w-48 h-48">
                        {/* Circular background */}
                        <div className="w-full h-full rounded-full bg-zinc-700"></div>
                        {/* Colored overlay based on score */}
                        <div
                          className="absolute top-0 left-0 w-full h-full rounded-full bg-zinc-700 opacity-20"
                          style={{
                            clipPath: `polygon(50% 50%, 50% 0, ${
                              50 +
                              50 *
                                Math.cos(
                                  (mockInsightsData.financialHealth
                                    .overallScore /
                                    100) *
                                    Math.PI *
                                    2 -
                                    Math.PI / 2
                                )
                            }% ${
                              50 +
                              50 *
                                Math.sin(
                                  (mockInsightsData.financialHealth
                                    .overallScore /
                                    100) *
                                    Math.PI *
                                    2 -
                                    Math.PI / 2
                                )
                            }%, ${
                              mockInsightsData.financialHealth.overallScore >=
                              75
                                ? "100% 0, 100% 50%,"
                                : ""
                            } ${
                              mockInsightsData.financialHealth.overallScore >=
                              50
                                ? "100% 100%, 50% 100%,"
                                : ""
                            } ${
                              mockInsightsData.financialHealth.overallScore >=
                              25
                                ? "0 100%, 0 50%,"
                                : ""
                            } ${
                              mockInsightsData.financialHealth.overallScore >= 1
                                ? "0 0, 50% 0"
                                : ""
                            })`,
                          }}
                        ></div>
                        {/* Score text */}
                        <div className="absolute inset-0 flex items-center justify-center flex-col">
                          <span
                            className={`text-5xl font-bold ${getHealthScoreColor(
                              mockInsightsData.financialHealth.overallScore
                            )}`}
                          >
                            {mockInsightsData.financialHealth.overallScore}
                          </span>
                          <span className="text-sm text-zinc-300">
                            Overall Score
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-8 w-full">
                        <div className="bg-zinc-950 p-4 rounded-lg text-center">
                          <h4 className="text-sm text-zinc-400 mb-2">
                            Savings Rate
                          </h4>
                          <p className="text-xl font-semibold text-green-500">
                            {mockInsightsData.financialHealth.savingsRate}%
                          </p>
                          <p className="text-xs text-zinc-500 mt-1">
                            Target: 20%
                          </p>
                        </div>
                        <div className="bg-zinc-950 p-4 rounded-lg text-center">
                          <h4 className="text-sm text-zinc-400 mb-2">
                            Debt-to-Income
                          </h4>
                          <p className="text-xl font-semibold text-yellow-500">
                            {mockInsightsData.financialHealth.debtToIncome}%
                          </p>
                          <p className="text-xs text-zinc-500 mt-1">
                            Target: &lt;25%
                          </p>
                        </div>
                        <div className="bg-zinc-950 p-4 rounded-lg text-center">
                          <h4 className="text-sm text-zinc-400 mb-2">
                            Emergency Fund
                          </h4>
                          <p className="text-xl font-semibold text-green-500">
                            {mockInsightsData.financialHealth.emergencyFund} mo
                          </p>
                          <p className="text-xs text-zinc-500 mt-1">
                            Target: 3-6 mo
                          </p>
                        </div>
                        <div className="bg-zinc-950 p-4 rounded-lg text-center">
                          <h4 className="text-sm text-zinc-400 mb-2">
                            Credit Usage
                          </h4>
                          <p className="text-xl font-semibold text-green-500">
                            {mockInsightsData.financialHealth.creditUtilization}
                            %
                          </p>
                          <p className="text-xs text-zinc-500 mt-1">
                            Target: &lt;30%
                          </p>
                        </div>
                        <div className="bg-zinc-950 p-4 rounded-lg text-center">
                          <h4 className="text-sm text-zinc-400 mb-2">
                            Investment
                          </h4>
                          <p className="text-xl font-semibold text-green-500">
                            {mockInsightsData.financialHealth.investments}%
                          </p>
                          <p className="text-xs text-zinc-500 mt-1">
                            Target: &gt;15%
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Alerts Tab Content */}
              <TabsContent value="alerts" className="mt-6">
                <Card className="bg-black border-zinc-700">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-lg flex font-normal font-outfit items-center text-zinc-100">
                        <AlertCircle className="mr-2 h-5 w-5 text-[#FF5A48]" />
                        Smart Alerts & Notifications
                      </CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-zinc-400 hover:text-white hover:bg-inherit"
                      >
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Refresh
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {mockInsightsData.smartAlerts.map((alert, index) => (
                        <div
                          key={index}
                          className="p-4 rounded-lg bg-zinc-950 border border-zinc-700 hover:border-zinc-600 transition-colors"
                        >
                          <div className="flex items-start">
                            <div
                              className={`
                          rounded-full p-2 flex items-center justify-center mr-4
                          ${
                            alert.type === "warning"
                              ? "bg-amber-500/10 text-amber-500"
                              : alert.type === "tip"
                              ? "bg-blue-500/10 text-blue-500"
                              : alert.type === "alert"
                              ? "bg-red-500/10 text-red-500"
                              : "bg-green-500/10 text-green-500"
                          }
                        `}
                            >
                              {alert.type === "warning" ? (
                                <AlertCircle className="h-5 w-5" />
                              ) : alert.type === "tip" ? (
                                <Lightbulb className="h-5 w-5" />
                              ) : alert.type === "alert" ? (
                                <AlertCircle className="h-5 w-5" />
                              ) : (
                                <Target className="h-5 w-5" />
                              )}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <h3 className="font-medium text-zinc-100">
                                  {alert.title}
                                </h3>
                                <Badge
                                  variant="outline"
                                  className={`
                                ${
                                  alert.severity === "low"
                                    ? "bg-green-950/30 text-green-400 border-green-900"
                                    : alert.severity === "medium"
                                    ? "bg-amber-950/30 text-amber-400 border-amber-900"
                                    : "bg-red-950/30 text-red-400 border-red-900"
                                }
                              `}
                                >
                                  {alert.severity}
                                </Badge>
                              </div>
                              <p className="text-sm text-zinc-400 mt-1">
                                {alert.description}
                              </p>
                              <div className="flex items-center mt-2 text-xs text-zinc-500">
                                <CalendarIcon className="h-3 w-3 mr-1" />
                                {new Date(
                                  alert.date
                                ).toLocaleDateString()} •{" "}
                                {new Date(alert.date).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Recommendations Tab Content */}
              <TabsContent value="recommendations" className="mt-6">
                <Card className="bg-black border-zinc-700">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex font-normal font-outfit items-center text-zinc-100">
                      <Brain className="mr-2 h-5 w-5 text-[#FF5A48]" />
                      AI-Powered Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-5">
                      {mockInsightsData.recommendations.map((rec) => (
                        <div
                          key={rec.id}
                          className="p-5 rounded-lg bg-zinc-950 border border-zinc-700 hover:border-zinc-600 transition-colors"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <h3 className="font-medium text-zinc-100 text-lg">
                              {rec.title}
                            </h3>
                            <Badge
                              variant="outline"
                              className="bg-zinc-200/10 text-zinc-200 border-zinc-200/30"
                            >
                              Potential Saving: {rec.savingPotential}
                            </Badge>
                          </div>
                          <p className="text-zinc-400 mb-4">
                            {rec.description}
                          </p>
                          <div className="flex items-center justify-between">
                            <div className="flex space-x-4">
                              <div>
                                <span className="text-xs text-zinc-500">
                                  Impact
                                </span>
                                <Badge
                                  variant="outline"
                                  className={`
                                mt-1 block
                                ${
                                  rec.impact === "high"
                                    ? "bg-green-950/30 text-green-400 border-green-900"
                                    : rec.impact === "medium"
                                    ? "bg-yellow-950/30 text-yellow-400 border-yellow-900"
                                    : "bg-blue-950/30 text-blue-400 border-blue-900"
                                }
                              `}
                                >
                                  {rec.impact}
                                </Badge>
                              </div>
                              <div>
                                <span className="text-xs text-zinc-500">
                                  Difficulty
                                </span>
                                <Badge
                                  variant="outline"
                                  className={`
                                mt-1 block
                                ${
                                  rec.difficulty === "low"
                                    ? "bg-green-950/30 text-green-400 border-green-900"
                                    : rec.difficulty === "medium"
                                    ? "bg-yellow-950/30 text-yellow-400 border-yellow-900"
                                    : "bg-red-950/30 text-red-400 border-red-900"
                                }
                              `}
                                >
                                  {rec.difficulty}
                                </Badge>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-white hover:text-[#FF5A48] hover:bg-inherit"
                            >
                              <span>Apply This Tip</span>
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </motion.div>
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
              Unlock deeper understanding of your finances
            </h2>
            <p className="text-xl text-zinc-400 mb-8">
              FinGenie’s AI decodes your financial patterns to deliver
              personalized insights, trend forecasts, and smarter
              recommendations.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={() => setLocation("/chat")}
                className="h-13 bg-[#FF5A48] hover:bg-white hover:text-black text-white px-8 py-3 text-lg font-normal rounded-m"
                data-testid="final-demo-button"
              >
                AskFin: Activate Smart Guidance
                <BrainCircuit className="mr-2 h-5 w-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => setLocation("/portfolio")}
                className="group bg-zinc-900 hover:bg-zinc-800 h-13 px-8 py-3 text-lg font-normal rounded-m border-border"
                data-testid="final-start-button"
              >
                View My Portfolio
                <span className="transform text-2xl font-bold transition-transform duration-300 ease-in-out group-hover:-translate-x-1">
                  <ArrowLeft className="w-5 h-5 ml-2" />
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
