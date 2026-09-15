import { useEffect } from "react";
import { motion } from "framer-motion";
import { useLocationWithScrollTop } from "../hooks/useLocationWithScrollTop";
import { useAppContext } from "../App";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { BorderBeam } from "../components/lightswind/border-beam";
import Typewriter from "typewriter-effect";
import AskFinBotLogo from "../assets/AskFin-Bot-Logo.png";
import {
  useScrollAnimation,
  useStaggerAnimation,
} from "../hooks/useScrollAnimation";
import introVideo from "../assets/intro-v2.mp4";
import {
  ArrowRight,
  TrendingUp,
  Shield,
  Zap,
  Target,
  PieChart,
  BarChart3,
  Calculator,
  Brain,
  Upload,
  MessageSquare,
  Eye,
  Play,
  Sparkles,
  Users,
} from "lucide-react";
import Footer from "./footer";
import Counter from "../components/ui/Counter";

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

export default function Landing() {
  const { setCurrentSection } = useAppContext();
  const [, setLocation] = useLocationWithScrollTop();
  const { user } = useAppContext();

  // Scroll animation hooks for different sections
  const heroBadgeAnim = useScrollAnimation({
    animationType: "scale",
    viewportSize: "large",
  });
  const heroTitleAnim = useScrollAnimation({
    animationType: "hero",
    viewportSize: "large",
  });
  const heroDescAnim = useScrollAnimation({
    animationType: "fadeIn",
    viewportSize: "large",
  });
  const heroButtonsAnim = useScrollAnimation({
    animationType: "slideUp",
    viewportSize: "large",
  });

  const logosContainerAnim = useScrollAnimation({ animationType: "fadeIn" });

  const featureStagger = useStaggerAnimation({ viewportSize: "default" });

  const beliefsSectionAnim = useScrollAnimation({ animationType: "fadeIn" });
  const beliefsStagger = useStaggerAnimation({ viewportSize: "default" });

  const howItWorksAnim = useScrollAnimation({ animationType: "fadeIn" });
  const stepsStagger = useStaggerAnimation({ viewportSize: "default" });

  const useCasesAnim = useScrollAnimation({ animationType: "fadeIn" });
  const useCasesStagger = useStaggerAnimation({ viewportSize: "default" });

  const ctaAnim = useScrollAnimation({ animationType: "slideUp" });

  useEffect(() => {
    setCurrentSection("landing");
  }, [setCurrentSection]);

  const handleGetStarted = () => {
    user ? setLocation("/user-dashboard") : setLocation("/dashboard");
  };

  const handleDemo = async () => {
    try {
      const response = await fetch("/api/demo", { method: "POST" });
      if (!response.ok) throw new Error("Demo creation failed");
      const result = await response.json();
      user ? setLocation("/chat") : setLocation("/chat");
    } catch (error) {
      console.error("Demo error:", error);
    }
  };

  const statistics = [
    {
      number: "50,000+",
      numericValue: 50000,
      suffix: "+",
      label: "Users Empowered",
      icon: <Users className="w-6 h-6" />,
      description: "Financial decisions improved",
    },
    {
      number: "2.5M+",
      numericValue: 2500000,
      suffix: "+",
      label: "Insights Generated",
      icon: <BarChart3 className="w-6 h-6" />,
      description: "AI-powered recommendations",
    },
    {
      number: "98%",
      numericValue: 98,
      suffix: "%",
      label: "Accuracy Rate",
      icon: <Target className="w-6 h-6" />,
      description: "In expense categorization",
    },
    {
      number: "₹12M+",
      numericValue: 12000000,
      prefix: "₹",
      suffix: "+",
      label: "Money Optimized",
      icon: <TrendingUp className="w-6 h-6" />,
      description: "Saved through our insights",
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <motion.div
        className="max-w-7xl mx-auto text-center"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <motion.div variants={itemVariants} className="mb-8">
          <section className="relative pt-12 pb-20 px-4 sm:px-6 lg:px-8 bg-black">
            <div className="relative z-20 max-w-7xl mx-auto text-center">
              <div className="mb-8">
                <div className="font-outfit relative mt-10 inline-flex items-center px-4 py-2 backdrop-blur rounded-full text-sm font-medium text-accent-foreground mb-8">
                  <Sparkles className="w-4 h-4 mr-2 text-[#FF5A48]" />
                  AI-Powered Financial Analysis
                  <BorderBeam
                    width={320}
                    height={50}
                    duration={4}
                    colorFrom="#FF5A48"
                    colorTo="#FF5A48"
                    opacity={0.8}
                    borderThickness={2}
                    beamBorderRadius={25}
                  />
                </div>

                <h1 className="font-outfit text-4xl sm:text-6xl lg:text-7xl tracking-tight text-foreground mb-6">
                  Financial wisdom built for
                  <span className="text-[#FF5A48] block">
                    <Typewriter
                      options={{
                        strings: [
                          "Smart Decisions",
                          "Intelligent Outcomes",
                          "High-Impact Results",
                          "Future-Proof Planning",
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

                <p className="text-xl sm:text-xl text-zinc-400 max-w-4xl mx-auto mb-8">
                  FinGenie analyzes your bank statements with AI to provide
                  personalized financial insights, budgeting advice, and
                  spending optimization — so you can take control of your
                  financial future.
                </p>

                <div className="mt-14 flex flex-col sm:flex-row gap-4 justify-center mb-12 z-100">
                  <Button
                    size="lg"
                    onClick={handleDemo}
                    className="group bg-zinc-900 hover:bg-zinc-800 text-white px-14 py-4 text-lg font-normal rounded-sm h-13"
                    data-testid="final-demo-button"
                  >
                    {user ? "Chat with AskFin" : "Demo with AI"}
                    {/* <Play className="w-5 h-5 ml-2" /> */}
                    <span className="group-hover:scale-110 transition-transform duration-300 ease-in-out">
                      <img
                        src={AskFinBotLogo}
                        alt="finGenie Logo"
                        className="rounded-full w-8 h-8 ml-2 align-middle"
                      />
                    </span>
                  </Button>
                  <Button
                    size="lg"
                    onClick={handleGetStarted}
                    className="group bg-white/90 hover:bg-[#FF5A48] text-black hover:text-white px-12 py-4 text-lg font-normal rounded-sm h-13"
                    data-testid="final-start-button"
                  >
                    {user ? "Go to Dashboard" : "Start Free Analysis"}
                    <span className="transform text-2xl font-bold transition-transform duration-300 ease-in-out group-hover:translate-x-1">
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </span>
                  </Button>
                  {/* <Button
                    size="lg"
                    onClick={() => setLocation("/login")}
                    className="bg-transparent hover:bg-zinc-900 border border-white/30 text-white px-10 py-4 text-lg font-normal rounded-sm h-13"
                    data-testid="login-redirect-button"
                  >
                    Sign In / Register
                  </Button> */}
                </div>

                {/* Video Section */}
                <div className="mt-16 mb-8 flex justify-center">
                  <div className="relative w-full max-w-4xl mx-auto -z-10">
                    <video
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full mt-[-200px] h-auto rounded-2xl -z-10 scale-[1.6]"
                      data-testid="intro-video"
                    >
                      <source src={introVideo} type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </motion.div>
      </motion.div>

      {/* Customer Logos */}
      <motion.section
        ref={logosContainerAnim.ref}
        variants={logosContainerAnim.variants}
        initial={logosContainerAnim.initial}
        animate={logosContainerAnim.animate}
        viewport={logosContainerAnim.viewport}
        className="py-16 bg-black"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between bg-black text-white px-8 py-6 overflow-hidden">
            <div className="text-center mb-8">
              <p className="font-outfit text-xl mt-6 font-semibold text-zinc-500 whitespace-nowrap">
                Trusted by leading
              </p>
              <p className="font-outfit text-xl font-semibold text-zinc-500 whitespace-nowrap">
                financial teams worldwide
              </p>
            </div>
            {/* Divider Line */}
            <div className="m-4 h-20 border border-left border-1 border-zinc-600 border-solid"></div>
            {/* Scrolling Logos Container */}
            <div className="flex gap-8 overflow-hidden">
              <div className="flex items-center gap-8 lg:gap-12 animate-scroll">
                {/* Customer Logos */}
                {[
                  {
                    id: "k",
                    label: "K company logo",
                    content: (
                      <svg
                        width="32"
                        height="32"
                        viewBox="0 0 32 32"
                        className="w-8 h-8"
                      >
                        <path
                          d="M8 4v24h4v-10l8 10h5l-9-11 8-9h-5l-7 8V4H8z"
                          fill="currentColor"
                          className="text-white/60 group-hover:text-white/80 transition-colors"
                        />
                      </svg>
                    ),
                  },
                  {
                    id: "pagos",
                    label: "Pagos company logo",
                    content: (
                      <div className="flex items-center space-x-1">
                        <div className="w-2 h-2 bg-white/60 rounded-full group-hover:bg-white/80 transition-colors"></div>
                        <span className="text-white/60 group-hover:text-white/80 font-medium text-lg tracking-wide transition-colors">
                          pagos
                        </span>
                      </div>
                    ),
                  },
                  {
                    id: "automox",
                    label: "Automox company logo",
                    content: (
                      <div className="flex items-center space-x-2">
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 20 20"
                          className="w-5 h-5"
                        >
                          <path
                            d="M10 2l8 6-8 6-8-6 8-6z"
                            fill="currentColor"
                            className="text-white/60 group-hover:text-white/80 transition-colors"
                          />
                        </svg>
                        <span className="text-white/60 group-hover:text-white/80 font-semibold text-sm tracking-wider transition-colors">
                          AUTOMOX
                        </span>
                      </div>
                    ),
                  },
                  {
                    id: "zep",
                    label: "Zep company logo",
                    content: (
                      <div className="flex items-center space-x-1">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          className="w-4 h-4"
                        >
                          <rect
                            x="2"
                            y="2"
                            width="12"
                            height="12"
                            rx="2"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="text-white/60 group-hover:text-white/80 transition-colors"
                          />
                        </svg>
                        <span className="text-white/60 group-hover:text-white/80 font-medium text-lg transition-colors">
                          zep
                        </span>
                      </div>
                    ),
                  },
                  {
                    id: "makeswift",
                    label: "Makeswift company logo",
                    content: (
                      <div className="flex items-center space-x-1">
                        <div className="flex space-x-0.5">
                          <div className="w-1.5 h-1.5 bg-white/60 group-hover:bg-white/80 transition-colors"></div>
                          <div className="w-1.5 h-1.5 bg-white/60 group-hover:bg-white/80 transition-colors"></div>
                        </div>
                        <span className="text-white/60 group-hover:text-white/80 font-medium text-sm italic tracking-wide transition-colors">
                          MAKESWIFT
                        </span>
                      </div>
                    ),
                  },
                  {
                    id: "plotly",
                    label: "Plotly company logo",
                    content: (
                      <div className="flex items-center space-x-2">
                        <svg
                          width="20"
                          height="16"
                          viewBox="0 0 20 16"
                          className="w-5 h-4"
                        >
                          <rect
                            x="0"
                            y="12"
                            width="4"
                            height="4"
                            fill="currentColor"
                            className="text-white/60 group-hover:text-white/80 transition-colors"
                          />
                          <rect
                            x="6"
                            y="8"
                            width="4"
                            height="8"
                            fill="currentColor"
                            className="text-white/60 group-hover:text-white/80 transition-colors"
                          />
                          <rect
                            x="12"
                            y="4"
                            width="4"
                            height="12"
                            fill="currentColor"
                            className="text-white/60 group-hover:text-white/80 transition-colors"
                          />
                          <rect
                            x="18"
                            y="0"
                            width="2"
                            height="16"
                            fill="currentColor"
                            className="text-white/60 group-hover:text-white/80 transition-colors"
                          />
                        </svg>
                        <span className="text-white/60 group-hover:text-white/80 font-medium text-lg transition-colors">
                          plotly
                        </span>
                      </div>
                    ),
                  },
                  {
                    id: "stecon",
                    label: "Stecon company logo",
                    content: (
                      <div className="flex items-center space-x-1">
                        <div className="w-3 h-3 border-2 border-white/60 group-hover:border-white/80 rounded transition-colors"></div>
                        <span className="text-white/60 group-hover:text-white/80 font-medium text-lg tracking-wide transition-colors">
                          stecon
                        </span>
                      </div>
                    ),
                  },
                ]
                  .concat([
                    // Duplicate set for seamless loop
                    {
                      id: "k-dup",
                      label: "K company logo",
                      content: (
                        <svg
                          width="32"
                          height="32"
                          viewBox="0 0 32 32"
                          className="w-8 h-8"
                        >
                          <path
                            d="M8 4v24h4v-10l8 10h5l-9-11 8-9h-5l-7 8V4H8z"
                            fill="currentColor"
                            className="text-white/60 group-hover:text-white/80 transition-colors"
                          />
                        </svg>
                      ),
                    },
                    {
                      id: "pagos-dup",
                      label: "Pagos company logo",
                      content: (
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 bg-white/60 rounded-full group-hover:bg-white/80 transition-colors"></div>
                          <span className="text-white/60 group-hover:text-white/80 font-medium text-lg tracking-wide transition-colors">
                            pagos
                          </span>
                        </div>
                      ),
                    },
                    {
                      id: "automox-dup",
                      label: "Automox company logo",
                      content: (
                        <div className="flex items-center space-x-2">
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            className="w-5 h-5"
                          >
                            <path
                              d="M10 2l8 6-8 6-8-6 8-6z"
                              fill="currentColor"
                              className="text-white/60 group-hover:text-white/80 transition-colors"
                            />
                          </svg>
                          <span className="text-white/60 group-hover:text-white/80 font-semibold text-sm tracking-wider transition-colors">
                            AUTOMOX
                          </span>
                        </div>
                      ),
                    },
                    {
                      id: "zep-dup",
                      label: "Zep company logo",
                      content: (
                        <div className="flex items-center space-x-1">
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            className="w-4 h-4"
                          >
                            <rect
                              x="2"
                              y="2"
                              width="12"
                              height="12"
                              rx="2"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              className="text-white/60 group-hover:text-white/80 transition-colors"
                            />
                          </svg>
                          <span className="text-white/60 group-hover:text-white/80 font-medium text-lg transition-colors">
                            zep
                          </span>
                        </div>
                      ),
                    },
                  ])
                  .map((logo, index) => (
                    <div
                      key={logo.id}
                      className="customer-logo group flex-shrink-0"
                      data-testid={`logo-${logo.id}`}
                      role="img"
                      aria-label={logo.label}
                    >
                      {logo.content}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Feature Sections */}
      <motion.section
        ref={featureStagger.container.ref}
        variants={featureStagger.container.variants}
        initial={featureStagger.container.initial}
        animate={featureStagger.container.animate}
        viewport={featureStagger.container.viewport}
        className="py-20 bg-black"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* CSV Upload & Analysis */}
          <motion.div
            variants={featureStagger.item.variants}
            className="grid lg:grid-cols-2 gap-12 items-center mb-24"
          >
            <div>
              <h2 className="font-outfit text-3xl sm:text-4xl font-semibold text-[#486CFF] mb-6">
                Upload statements and get instant insights
              </h2>
              <p className="text-xl text-zinc-400 mb-6">
                Simply upload your bank statement CSV and watch as our AI
                analyzes your spending patterns, categorizes transactions, and
                identifies opportunities for financial improvement.
              </p>
              <div className="space-y-4">
                <div className="flex items-center">
                  <Upload className="w-5 h-5 text-[#486CFF] mr-3" />
                  <span className="text-zinc-400">
                    Secure CSV file processing
                  </span>
                </div>
                <div className="flex items-center">
                  <Brain className="w-5 h-5 text-[#486CFF] mr-3" />
                  <span className="text-zinc-400">
                    AI-powered transaction categorization
                  </span>
                </div>
                <div className="flex items-center">
                  <Eye className="w-5 h-5 text-[#486CFF] mr-3" />
                  <span className="text-zinc-400">
                    Real-time financial insights
                  </span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-[#486CFF]/20 dark:to-indigo-900/20 rounded-2xl p-8">
                <div className="w-full h-64 bg-card rounded-lg shadow-lg flex items-center justify-center">
                  <div className="text-center">
                    <Upload className="w-12 h-12 text-[#486CFF] mx-auto mb-4" />
                    <p className="text-zinc-400">Drag & drop your CSV file</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Dashboard & Analytics */}
          <motion.div
            variants={featureStagger.item.variants}
            className="grid lg:grid-cols-2 gap-12 items-center mb-24"
          >
            <div className="lg:order-2">
              <h2 className="font-outfit text-3xl sm:text-4xl font-semibold text-[#92FE9E] mb-6">
                Visualize your financial health
              </h2>
              <p className="text-xl text-zinc-400 mb-6">
                Beautiful, interactive charts show your spending breakdown,
                income vs expenses, and financial trends over time. Get the full
                picture of your finances at a glance.
              </p>
              <div className="space-y-4">
                <div className="flex items-center">
                  <PieChart className="w-5 h-5 text-[#92FE9E] mr-3" />
                  <span className="text-zinc-400">
                    Interactive expense breakdowns
                  </span>
                </div>
                <div className="flex items-center">
                  <BarChart3 className="w-5 h-5 text-[#92FE9E] mr-3" />
                  <span className="text-zinc-400">
                    Income vs expense tracking
                  </span>
                </div>
                <div className="flex items-center">
                  <TrendingUp className="w-5 h-5 text-[#92FE9E] mr-3" />
                  <span className="text-zinc-400">
                    Financial trend analysis
                  </span>
                </div>
              </div>
            </div>
            <div className="lg:order-1">
              <div className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 rounded-2xl p-8">
                <div className="w-full h-64 bg-card rounded-lg shadow-lg p-6">
                  <div className="grid grid-cols-2 gap-4 h-full">
                    <div className="bg-blue-100 dark:bg-[#486CFF]/20 rounded-lg p-4">
                      <PieChart className="w-8 h-8 text-[#486CFF] mb-2" />
                      <p className="text-sm text-zinc-400">Spending</p>
                    </div>
                    <div className="bg-emerald-100 dark:bg-[#92FE9E]/10 rounded-lg p-4">
                      <BarChart3 className="w-8 h-8 text-[#92FE9E] mb-2" />
                      <p className="text-sm text-zinc-400">Trends</p>
                    </div>
                    <div className="bg-purple-100 dark:bg-purple-900/30 rounded-lg p-4 col-span-2">
                      <TrendingUp className="w-8 h-8 text-[#FE92E5] mb-2" />
                      <p className="text-sm text-zinc-400">
                        Financial Health Score
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* AI Chat */}
          <motion.div
            variants={featureStagger.item.variants}
            className="grid lg:grid-cols-2 gap-12 items-center"
          >
            <div>
              <h2 className="font-outfit text-3xl sm:text-4xl font-semibold text-[#FE92E5] mb-6">
                Chat with your personal financial advisor
              </h2>
              <p className="text-xl text-zinc-400 mb-6">
                Get personalized financial advice powered by AI. Ask questions
                about your spending, get budgeting tips, and receive actionable
                recommendations based on your actual financial data.
              </p>
              <div className="space-y-4">
                <div className="flex items-center">
                  <MessageSquare className="w-5 h-5 text-[#FE92E5] mr-3" />
                  <span className="text-zinc-400">
                    Conversational financial guidance
                  </span>
                </div>
                <div className="flex items-center">
                  <Target className="w-5 h-5 text-[#FE92E5] mr-3" />
                  <span className="text-zinc-400">
                    Personalized budgeting advice
                  </span>
                </div>
                <div className="flex items-center">
                  <Shield className="w-5 h-5 text-[#FE92E5] mr-3" />
                  <span className="text-zinc-400">
                    Data-driven recommendations
                  </span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-[#FE92E5]/10 rounded-2xl p-8">
                <div className="w-full h-64 bg-card rounded-lg shadow-lg p-6">
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <div className="bg-black rounded-full w-8 h-8 flex items-center justify-center">
                        <Brain className="w-4 h-4 text-[#FF5A48]" />
                      </div>
                      <div className="bg-zinc-800 rounded-lg p-3 flex-1">
                        <p className="text-sm text-white">
                          Based on your spending, I recommend reducing dining
                          out by $200/month...
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3 justify-end">
                      <div className="bg-zinc-800 rounded-lg p-3 text-white text-sm max-w-xs">
                        How can I save more money each month?
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="bg-black rounded-full w-8 h-8 flex items-center justify-center">
                        <Brain className="w-4 h-4 text-[#FF5A48]" />
                      </div>
                      <div className="flex items-center space-x-1 mt-5">
                        <div className="flex space-x-1">
                          <motion.div
                            animate={{
                              y: [0, -8, 0],
                              scale: [1, 1.2, 1],
                            }}
                            transition={{
                              duration: 0.8,
                              repeat: Infinity,
                              ease: "easeInOut",
                              delay: 0,
                            }}
                            className="w-1.5 h-1.5 bg-[#FF5A48] rounded-full"
                          />
                          <motion.div
                            animate={{
                              y: [0, -8, 0],
                              scale: [1, 1.2, 1],
                            }}
                            transition={{
                              duration: 0.8,
                              repeat: Infinity,
                              ease: "easeInOut",
                              delay: 0.2,
                            }}
                            className="w-1.5 h-1.5 bg-[#FF5A48] rounded-full"
                          />
                          <motion.div
                            animate={{
                              y: [0, -8, 0],
                              scale: [1, 1.2, 1],
                            }}
                            transition={{
                              duration: 0.8,
                              repeat: Infinity,
                              ease: "easeInOut",
                              delay: 0.4,
                            }}
                            className="w-1.5 h-1.5 bg-[#FF5A48] rounded-full"
                          />
                        </div>
                      </div>
                      <div className=" rounded-lg p-3 flex-1">
                        <p className="text-sm text-white ml-[-15px]">
                          AskFin is thinking...
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* What We Believe */}
      <motion.section
        ref={beliefsSectionAnim.ref}
        variants={beliefsSectionAnim.variants}
        initial={beliefsSectionAnim.initial}
        animate={beliefsSectionAnim.animate}
        viewport={beliefsSectionAnim.viewport}
        className="py-20 bg-black"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-outfit text-3xl sm:text-4xl text-foreground mb-4">
              What we believe
            </h2>
          </div>

          <motion.div
            ref={beliefsStagger.container.ref}
            variants={beliefsStagger.container.variants}
            initial={beliefsStagger.container.initial}
            animate={beliefsStagger.container.animate}
            viewport={beliefsStagger.container.viewport}
            className="grid md:grid-cols-3 gap-8"
          >
            {[
              {
                title: "Financial literacy should be accessible",
                desc: "Everyone deserves personalized financial guidance, not just the wealthy",
                points: [
                  "• AI democratizes financial expertise",
                  "• Simple tools for complex decisions",
                ],
              },
              {
                title: "Data drives better decisions",
                desc: "Your actual spending patterns tell the real story",
                points: [
                  "• Insights based on real transactions",
                  "• Personalized advice, not generic tips",
                ],
              },
              {
                title: "Privacy is paramount",
                desc: "Your financial data stays secure and private",
                points: [
                  "• Local processing when possible",
                  "• No data selling or sharing",
                ],
              },
            ].map((belief, index) => (
              <motion.div key={index} variants={beliefsStagger.item.variants}>
                <h3 className="font-outfit text-xl text-foreground mb-4">
                  {belief.title}
                </h3>
                <p className="text-zinc-400 mb-4">{belief.desc}</p>
                <ul className="space-y-2 text-sm text-zinc-400">
                  {belief.points.map((point, idx) => (
                    <li key={idx}>{point}</li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* How It Works */}
      <motion.section
        ref={howItWorksAnim.ref}
        variants={howItWorksAnim.variants}
        initial={howItWorksAnim.initial}
        animate={howItWorksAnim.animate}
        viewport={howItWorksAnim.viewport}
        className="py-20 bg-black"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-outfit text-3xl sm:text-4xl text-foreground mb-4">
              How it works
            </h2>
            <p className="text-xl text-zinc-400 max-w-3xl mx-auto">
              FinGenie delivers personalized financial insights in three simple
              steps
            </p>
          </div>

          <motion.div
            ref={stepsStagger.container.ref}
            variants={stepsStagger.container.variants}
            initial={stepsStagger.container.initial}
            animate={stepsStagger.container.animate}
            viewport={stepsStagger.container.viewport}
            className="grid md:grid-cols-3 gap-8 mb-12"
          >
            {[
              {
                icon: Upload,
                color: "#486CFF",
                bgColor: "blue-100 dark:bg-blue-900/30",
                title: "Upload your data",
                desc: "Securely upload your bank statement CSV file for analysis",
              },
              {
                icon: Brain,
                color: "#92FE9E",
                bgColor: "emerald-100 dark:bg-emerald-900/30",
                title: "AI analyzes patterns",
                desc: "Our AI processes your transactions and identifies spending patterns",
              },
              {
                icon: MessageSquare,
                color: "#FE92E5",
                bgColor: "purple-100 dark:bg-purple-900/30",
                title: "Get personalized advice",
                desc: "Chat with AI for tailored financial guidance and actionable insights",
              },
            ].map((step, index) => (
              <motion.div
                key={index}
                variants={stepsStagger.item.variants}
                className="text-center"
              >
                <div
                  className={`w-16 h-16 bg-${step.bgColor} rounded-full flex items-center justify-center mx-auto mb-6`}
                >
                  <step.icon
                    className="w-8 h-8"
                    style={{ color: step.color }}
                  />
                </div>
                <h3 className="font-outfit text-xl text-foreground mb-4">
                  {step.title}
                </h3>
                <p className="text-zinc-400">{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <motion.div
          className="max-w-7xl mx-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="text-center mb-16">
            <h2 className="font-outfit text-3xl sm:text-4xl text-foreground text-center mb-8">
              Impact by the Numbers
            </h2>
            <p className="text-xl text-zinc-400 max-w-3xl mx-auto">
              Real results from real users who've transformed their financial
              lives with FinGenie.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {statistics.map((stat) => (
              <motion.div
                key={stat.label}
                variants={itemVariants}
                className="relative"
                data-testid={`stat-${stat.label
                  .toLowerCase()
                  .replace(" ", "-")}`}
              >
                <Card className="relative bg-zinc-900/50 backdrop-blur border-zinc-800 text-center p-6 hover:bg-zinc-800/50 transition-all duration-300 group hover:scale-105">
                  <div className="flex justify-center mb-4">
                    <div className="p-3 rounded-full bg-[#FF5A48]/20 text-[#FF5A48] group-hover:bg-[#FF5A48]/30 transition-colors">
                      {stat.icon}
                    </div>
                  </div>
                  <div className="font-outfit font-normal text-4xl text-white mb-2 font-outfit">
                    <Counter
                      targetValue={stat.numericValue}
                      prefix={stat.prefix || ""}
                      suffix={stat.suffix || ""}
                      duration={2500}
                      className="font-outfit font-normal text-4xl text-white"
                    />
                  </div>
                  <div className="font-outfit text-lg font-normal text-zinc-300 mb-2">
                    {stat.label}
                  </div>
                  <div className="font-outfit font-normal text-sm text-zinc-400">
                    {stat.description}
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Use Cases */}
      <motion.section
        ref={useCasesAnim.ref}
        variants={useCasesAnim.variants}
        initial={useCasesAnim.initial}
        animate={useCasesAnim.animate}
        viewport={useCasesAnim.viewport}
        className="py-20 bg-black"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-outfit text-3xl sm:text-4xl text-foreground mb-4">
              Built for every financial goal
            </h2>
            <p className="text-xl text-zinc-400">
              Whether you're budgeting, saving, or planning for the future
            </p>
          </div>

          <motion.div
            ref={useCasesStagger.container.ref}
            variants={useCasesStagger.container.variants}
            initial={useCasesStagger.container.initial}
            animate={useCasesStagger.container.animate}
            viewport={useCasesStagger.container.viewport}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {[
              {
                icon: Calculator,
                title: "Budget optimization",
                desc: "Find areas to cut spending and optimize your budget",
              },
              {
                icon: Target,
                title: "Savings goals",
                desc: "Set and track progress toward your financial goals",
              },
              {
                icon: PieChart,
                title: "Expense analysis",
                desc: "Understand where your money goes each month",
              },
              {
                icon: TrendingUp,
                title: "Investment planning",
                desc: "Identify surplus income for investment opportunities",
              },
              {
                icon: Shield,
                title: "Financial health",
                desc: "Monitor and improve your overall financial wellness",
              },
              {
                icon: Zap,
                title: "Quick insights",
                desc: "Get instant, reliable answers to your financial questions",
              },
            ].map((item, index) => (
              <motion.div key={index} variants={useCasesStagger.item.variants}>
                <Card className="feature-card-dark p-6">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-black rounded-lg flex items-center justify-center mb-4">
                    <item.icon className="w-6 h-6 text-[#FF5A48]" />
                  </div>
                  <h3 className="font-outfit text-lg text-foreground mb-2">
                    {item.title}
                  </h3>
                  <p className="text-zinc-400">{item.desc}</p>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* Final CTA */}
      <motion.section
        ref={ctaAnim.ref}
        variants={ctaAnim.variants}
        initial={ctaAnim.initial}
        animate={ctaAnim.animate}
        viewport={ctaAnim.viewport}
        className="py-20 bg-black"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-outfit text-3xl sm:text-4xl text-foreground mb-6">
            Take control of your finances today
          </h2>
          <p className="text-xl text-zinc-400 mb-8">
            Join thousands who are making smarter financial decisions with
            FinGenie
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={user ? () => setLocation("/insights") : handleDemo}
              className="h-13 bg-[#FF5A48] hover:bg-white hover:text-black text-white px-8 py-3 text-lg font-normal rounded-m"
              data-testid="final-demo-button"
            >
              {user ? "View My Insights" : "Try Demo"}
              <Play className="w-5 h-5 mr-2" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={
                user ? () => setLocation("/portfolio") : handleGetStarted
              }
              className="group bg-zinc-900 hover:bg-zinc-800 h-13 px-8 py-3 text-lg font-normal rounded-m border-border"
              data-testid="final-start-button"
            >
              {user ? "Explore My Portfolio" : "Start Free Analysis"}
              <span className="transform text-2xl font-bold transition-transform duration-300 ease-in-out group-hover:translate-x-1">
                <ArrowRight className="w-5 h-5 ml-2" />
              </span>
            </Button>
          </div>
        </div>
      </motion.section>

      {/* Footer Component */}
      <Footer />
    </div>
  );
}
