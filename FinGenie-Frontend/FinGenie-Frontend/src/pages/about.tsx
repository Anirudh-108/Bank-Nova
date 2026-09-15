import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useAppContext } from "../App";
import { useLocationWithScrollTop } from "../hooks/useLocationWithScrollTop";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { BorderBeam } from "../components/lightswind/border-beam";
import Typewriter from "typewriter-effect";
import DeveloperSpotlight from "../components/about/DeveloperSpotlight";
import Counter from "../components/ui/Counter";
import clockAnimation from "../assets/clock-animation.mp4";
import {
  Brain,
  Users,
  Target,
  TrendingUp,
  Eye,
  Globe,
  ArrowRight,
  BarChart3,
  Lock,
  Lightbulb,
  Heart,
  Award,
  CheckCircle,
  Rocket,
  MessageSquare,
} from "lucide-react";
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

export default function About() {
  const { setCurrentSection } = useAppContext();
  const [, setLocation] = useLocationWithScrollTop();
  const videoRef = useRef<HTMLVideoElement>(null);
  const { user } = useAppContext();

  useEffect(() => {
    setCurrentSection("about");
  }, [setCurrentSection]);

  // Effect to ensure video plays when component mounts
  useEffect(() => {
    // Wait a brief moment for the DOM to be ready
    const timer = setTimeout(() => {
      if (videoRef.current) {
        // Try to play the video
        const playPromise = videoRef.current.play();

        // Handle the play promise to avoid errors
        if (playPromise !== undefined) {
          playPromise.catch((error) => {
            console.log("Video play was prevented by browser:", error);
            // Try playing again on user interaction
            document.addEventListener("click", function playVideoOnClick() {
              if (videoRef.current) {
                videoRef.current.play();
              }
              document.removeEventListener("click", playVideoOnClick);
            });
          });
        }
      }
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  const handleGetStarted = () => {
    setLocation("/dashboard");
  };

  const coreValues = [
    {
      icon: <Brain className="w-8 h-8" />,
      title: "Innovation",
      description:
        "Leveraging cutting-edge AI to transform how people understand their finances.",
      color: "#FF5A48",
    },
    {
      icon: <Lock className="w-8 h-8" />,
      title: "Privacy",
      description:
        "Your financial data stays secure and private - we never store or share your information.",
      color: "#10B981",
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: "Accessibility",
      description:
        "Making advanced financial analysis accessible to everyone, regardless of experience.",
      color: "#3B82F6",
    },
    {
      icon: <Lightbulb className="w-8 h-8" />,
      title: "Intelligence",
      description:
        "Turning complex data into clear, actionable insights you can understand and act upon.",
      color: "#F59E0B",
    },
  ];

  const statistics = [
    {
      number: "25,000+",
      numericValue: 25000,
      suffix: "+",
      label: "Active Users",
      icon: <Users className="w-6 h-6" />,
      description: "Trust FinGenie with their finances",
    },
    {
      number: "1.2M+",
      numericValue: 1200000,
      suffix: "+",
      label: "Documents Processed",
      icon: <BarChart3 className="w-6 h-6" />,
      description: "Bank statements analyzed",
    },
    {
      number: "99.2%",
      numericValue: 99.2,
      suffix: "%",
      label: "Data Accuracy",
      icon: <Target className="w-6 h-6" />,
      description: "In financial data extraction",
    },
    {
      number: "₹8.5M+",
      numericValue: 8500000,
      prefix: "₹",
      suffix: "+",
      label: "Cost Savings",
      icon: <TrendingUp className="w-6 h-6" />,
      description: "Generated for our users",
    },
  ];

  const journeyMilestones = [
    {
      year: "2023",
      title: "The Vision",
      description:
        "Recognized the need for accessible, AI-driven financial analysis for everyday users.",
      icon: <Eye className="w-5 h-5" />,
    },
    {
      year: "2024",
      title: "AI Foundation",
      description:
        "Developed proprietary algorithms to analyze spending patterns and provide personalized insights.",
      icon: <Brain className="w-5 h-5" />,
    },
    {
      year: "2024",
      title: "User-Centric Design",
      description:
        "Created an intuitive interface that makes complex financial data easy to understand.",
      icon: <Heart className="w-5 h-5" />,
    },
    {
      year: "2025",
      title: "Scale & Impact",
      description:
        "Empowering thousands of users to make smarter financial decisions every day.",
      icon: <Rocket className="w-5 h-5" />,
    },
  ];

  return (
    <div className="min-h-screen bg-black">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <motion.div
          className="max-w-7xl mx-auto text-center"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="mb-8">
            <div className="font-outfit relative inline-flex items-center px-6 py-3 bg-black backdrop-blur rounded-full text-sm font-medium text-white mb-8">
              About FinGenie
              <BorderBeam
                width={200}
                height={50}
                duration={4}
                colorFrom="#FF5A48"
                colorTo="#FF5A48"
                opacity={0.8}
                borderThickness={2}
                beamBorderRadius={25}
              />
            </div>

            <h1 className="font-outfit text-4xl sm:text-6xl lg:text-7xl text-white mb-6">
              Empowering financial decisions through{" "}
              <div className="text-[#FF5A48]">
                <Typewriter
                  options={{
                    strings: [
                      "AI-powered Insights",
                      "Intelligent Analysis",
                      "Smart Recommendations",
                      "Data-Driven Wisdom",
                    ],
                    autoStart: true,
                    loop: true,
                    deleteSpeed: 20,
                    delay: 100,
                    cursor: " >",
                  }}
                />
              </div>
            </h1>

            <p className="text-xl text-zinc-400 max-w-4xl mx-auto mb-8">
              We believe everyone deserves access to sophisticated financial
              analysis. FinGenie democratizes wealth management by making
              AI-powered insights accessible to all, transforming how people
              understand and optimize their money.
            </p>

            {/* Video Section - Perfect Black Background Blending */}
            <div className="mt-10 mb-10 bg-black">
              <div className="relative w-full max-w-xl mx-auto bg-black">
                <div className="w-1/2 mx-auto bg-black">
                  <div
                    className="video-container bg-black"
                    style={{
                      position: "relative",
                      overflow: "hidden",
                      backgroundColor: "#000000",
                    }}
                  >
                    {/* Video element with explicit black background */}
                    <video
                      ref={videoRef}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-auto bg-black"
                      data-testid="intro-video"
                      key="clock-animation-video"
                      style={{
                        mixBlendMode: "screen",
                        opacity: "0.95",
                        backgroundColor: "#000000",
                        background: "#000000",
                      }}
                    >
                      <source src={clockAnimation} type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>

                    {/* Fade-out edges for perfect blending with black bg */}
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        right: 0,
                        bottom: 0,
                        left: 0,
                        boxShadow: "inset 0 0 50px 15px black",
                        pointerEvents: "none",
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Developer Spotlight Section */}
      <div className="mt-[-80px]">
        <DeveloperSpotlight />
      </div>

      {/* Journey/Story Section */}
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
              Our Journey to Financial Democracy
            </h2>
            <p className="text-xl text-zinc-400 max-w-3xl mx-auto">
              From recognizing a gap in accessible financial tools to building
              the future of AI-powered personal finance analysis.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {journeyMilestones.map((milestone) => (
              <motion.div
                key={milestone.year}
                variants={itemVariants}
                className="relative"
                data-testid={`milestone-${milestone.year}`}
              >
                <Card className="relative bg-zinc-900/50 backdrop-blur border-zinc-800 h-full hover:bg-zinc-800/50 transition-colors group">
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 rounded-lg bg-[#FF5A48]/20 text-[#FF5A48] group-hover:bg-[#FF5A48]/30 transition-colors">
                        {milestone.icon}
                      </div>
                      <span className="text-[#FF5A48] font-semibold text-lg">
                        {milestone.year}
                      </span>
                    </div>
                    <CardTitle className="font-outfit font-normal text-white text-xl">
                      {milestone.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-zinc-400 leading-relaxed">
                      {milestone.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Core Values Section */}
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
              Our Core Values
            </h2>
            <p className="text-xl text-zinc-400 max-w-3xl mx-auto">
              The principles that guide every decision we make and every feature
              we build.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {coreValues.map((value) => (
              <motion.div
                key={value.title}
                variants={itemVariants}
                className="relative"
                data-testid={`value-${value.title.toLowerCase()}`}
              >
                <Card className="relative bg-zinc-900/50 backdrop-blur border-zinc-800 h-full hover:bg-zinc-800/50 transition-all duration-300 group hover:scale-105">
                  <CardHeader className="pb-4">
                    <div className="flex items-start gap-4">
                      <div
                        className="p-3 rounded-xl text-white group-hover:scale-110 transition-transform"
                        style={{
                          backgroundColor: `${value.color}20`,
                          color: value.color,
                        }}
                      >
                        {value.icon}
                      </div>
                      <div className="flex-1">
                        <CardTitle className="font-outfit font-normal text-white text-2xl mb-2">
                          {value.title}
                        </CardTitle>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-zinc-400 leading-relaxed text-lg">
                      {value.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Statistics Section */}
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
              Trusted. Proven. Transformative.
            </h2>
            <p className="text-xl text-zinc-400 max-w-3xl mx-auto">
              From accuracy to savings, FinGenie delivers measurable results
              that redefine financial clarity.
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
                      decimals={stat.numericValue === 99.2 ? 1 : 0}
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

      {/* Vision Statement & CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <motion.div
          className="max-w-7xl mx-auto text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="mb-12">
            <h2 className="font-outfit text-3xl sm:text-4xl text-foreground text-center mb-8">
              The Future of Personal Finance
            </h2>
            <p className="text-xl text-zinc-400 max-w-4xl mx-auto leading-relaxed">
              We envision a world where everyone has access to the same level of
              financial intelligence that was once reserved for the wealthy.
              Through AI-powered analysis, personalized insights, and intuitive
              design, we're making that vision a reality—one user at a time.
            </p>
          </motion.div>

          <motion.div variants={itemVariants} className="relative inline-block">
            <Card className="bg-zinc-900/50 backdrop-blur border-zinc-800 p-8 max-w-2xl">
              <div className="mb-6">
                <Award className="w-12 h-12 text-[#FF5A48] mx-auto mb-4" />
                <h3 className="text-2xl font-outfit font-normal text-white mb-4">
                  Ready to Transform Your Finances?
                </h3>
                <p className="text-zinc-400 mb-6">
                  Join thousands of users who've already discovered the power of
                  AI-driven financial insights.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={
                    user
                      ? () => setLocation("/user-dashboard")
                      : handleGetStarted
                  }
                  className="bg-[#FF5A48] hover:bg-[#FF5A48]/80 text-white px-8 py-3 text-lg font-normal rounded-lg group"
                  data-testid="cta-get-started"
                >
                  {user ? "Got to Dashboard" : "Get Started Free"}
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setLocation("/chat")}
                  className="bg-zinc-900 hover:bg-zinc-800 px-8 py-3 text-lg font-normal rounded-lg"
                  data-testid="cta-learn-more"
                >
                  <MessageSquare className="w-5 h-5 mr-2" />
                  Ask Our AI
                </Button>
              </div>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants} className="mt-12 text-center">
            <div className="flex justify-center items-center gap-2 text-zinc-500 text-sm">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>No credit card required</span>
              <span className="mx-2">•</span>
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Data stays private</span>
              <span className="mx-2">•</span>
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Start in seconds</span>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Footer Component */}
      <Footer />
    </div>
  );
}
