import { motion } from "framer-motion";
import { useLocation } from "wouter";
import Typewriter from "typewriter-effect";
import {
  ArrowRight,
  Award,
  BarChart3,
  Brain,
  CheckCircle,
  Eye,
  Globe,
  Heart,
  Lightbulb,
  Lock,
  MessageSquare,
  Rocket,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { BorderBeam } from "@/components/lightswind/border-beam";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Counter from "@/components/ui/Counter";
import { useAuth } from "@/context/AuthContext";
import { homePathFor } from "@/lib/authPaths";
import Footer from "@/pages/Footer";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.15 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut" },
  },
};

const coreValues = [
  {
    icon: <Brain className="h-8 w-8" />,
    title: "Innovation",
    description:
      "Leveraging RAG AI and modern banking microservices to transform how customers understand products, fees, and money moves.",
    color: "#0B5CAD",
  },
  {
    icon: <Lock className="h-8 w-8" />,
    title: "Privacy",
    description:
      "Your banking data stays protected behind JWT sessions, role-based access, and enterprise-grade gateway controls.",
    color: "#0D9488",
  },
  {
    icon: <Globe className="h-8 w-8" />,
    title: "Accessibility",
    description:
      "Making policy clarity and everyday banking accessible — whether you are opening an account or asking the Concierge.",
    color: "#003B70",
  },
  {
    icon: <Lightbulb className="h-8 w-8" />,
    title: "Intelligence",
    description:
      "Turning fee schedules, limits, and KYC docs into clear, cited answers you can trust and act on.",
    color: "#1A6FDB",
  },
];

const statistics = [
  {
    numericValue: 120000,
    suffix: "+",
    label: "Active Customers",
    icon: <Users className="h-6 w-6" />,
    description: "Trust BankNova with everyday banking",
  },
  {
    numericValue: 45000,
    suffix: "+",
    label: "AI Answers Grounded",
    icon: <BarChart3 className="h-6 w-6" />,
    description: "RAG citations from BankNova policy",
  },
  {
    numericValue: 99.2,
    suffix: "%",
    label: "Service Reliability",
    icon: <Target className="h-6 w-6" />,
    description: "Across gateway and core services",
    decimals: 1,
  },
  {
    numericValue: 850000,
    suffix: "+",
    label: "Transfers Settled",
    icon: <TrendingUp className="h-6 w-6" />,
    description: "Saga-backed money movement",
  },
];

const journeyMilestones = [
  {
    year: "2023",
    title: "The Vision",
    description:
      "Recognized the need for a unified enterprise banking platform with clear, trustworthy digital experiences.",
    icon: <Eye className="h-5 w-5" />,
  },
  {
    year: "2024",
    title: "Core Platform",
    description:
      "Built accounts, transfers, loans, and notifications behind a secure API gateway with Kafka saga reliability.",
    icon: <Brain className="h-5 w-5" />,
  },
  {
    year: "2025",
    title: "RAG AI Concierge",
    description:
      "Added policy-grounded AI so customers get cited answers on fees, limits, loans, and KYC — not generic chat.",
    icon: <Heart className="h-5 w-5" />,
  },
  {
    year: "2026",
    title: "Scale & Trust",
    description:
      "Empowering customers and admins with secure banking flows and intelligent, document-backed guidance.",
    icon: <Rocket className="h-5 w-5" />,
  },
];

export default function AboutPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <section className="relative overflow-hidden px-4 pb-16 pt-16 sm:px-6 sm:pt-20 lg:px-8">
        <div className="pointer-events-none absolute inset-0 hero-gradient" />
        <div className="pointer-events-none absolute inset-0 financial-grid-bg opacity-40" />

        <motion.div
          className="relative z-10 mx-auto max-w-7xl text-center"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="mb-8">
            <div className="relative mb-8 inline-flex items-center rounded-full border border-slate-200 bg-white/90 px-6 py-3 text-sm font-medium text-slate-600 shadow-sm backdrop-blur">
              About BankNova
              <BorderBeam
                width={200}
                height={48}
                duration={4}
                colorFrom="#0B5CAD"
                colorTo="#0D9488"
                opacity={0.85}
                borderThickness={2}
                beamBorderRadius={25}
              />
            </div>

            <h1 className="font-outfit mb-5 text-2xl font-medium tracking-tight text-slate-600 sm:text-3xl lg:text-4xl">
              Empowering banking decisions through{" "}
              <span className="mt-1.5 block font-semibold text-brand/80">
                <Typewriter
                  options={{
                    strings: [
                      "AI-powered Insights",
                      "Trusted Transfers",
                      "Policy-Grounded Answers",
                      "Enterprise Security",
                    ],
                    autoStart: true,
                    loop: true,
                    deleteSpeed: 28,
                    delay: 80,
                    cursor: " ›",
                  }}
                />
              </span>
            </h1>

            <p className="mx-auto mb-8 max-w-3xl text-base text-slate-500 sm:text-lg">
              We believe everyone deserves clear banking — secure accounts,
              reliable transfers, and answers grounded in real BankNova
              policies. Our platform unifies core banking services with a RAG AI
              Concierge that cites fee schedules, limits, and KYC guidance.
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* Journey */}
      <section className="border-t border-slate-200 bg-white px-4 py-20 sm:px-6 lg:px-8">
        <motion.div
          className="mx-auto max-w-7xl"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="mb-16 text-center">
            <h2 className="font-outfit mb-4 text-3xl text-brand-navy sm:text-4xl">
              Our Journey to Trusted Digital Banking
            </h2>
            <p className="mx-auto max-w-3xl text-xl text-slate-500">
              From a vision for clearer money moves to a platform that banks —
              and answers — with confidence.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {journeyMilestones.map((milestone) => (
              <motion.div key={`${milestone.year}-${milestone.title}`} variants={itemVariants}>
                <Card className="feature-card-dark h-full transition-colors">
                  <CardHeader className="pb-4">
                    <div className="mb-2 flex items-center gap-3">
                      <div className="rounded-lg bg-brand-soft p-2 text-brand">
                        {milestone.icon}
                      </div>
                      <span className="text-lg font-semibold text-brand">
                        {milestone.year}
                      </span>
                    </div>
                    <CardTitle className="text-xl font-normal">
                      {milestone.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="leading-relaxed text-slate-500">
                      {milestone.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Core Values */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <motion.div
          className="mx-auto max-w-7xl"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="mb-16 text-center">
            <h2 className="font-outfit mb-4 text-3xl text-brand-navy sm:text-4xl">
              Our Core Values
            </h2>
            <p className="mx-auto max-w-3xl text-xl text-slate-500">
              The principles that guide every service we ship and every answer
              the Concierge returns.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {coreValues.map((value) => (
              <motion.div key={value.title} variants={itemVariants}>
                <Card className="feature-card-dark h-full transition-all duration-300 hover:scale-[1.02]">
                  <CardHeader className="pb-4">
                    <div className="flex items-start gap-4">
                      <div
                        className="rounded-xl p-3 transition-transform group-hover:scale-110"
                        style={{
                          backgroundColor: `${value.color}18`,
                          color: value.color,
                        }}
                      >
                        {value.icon}
                      </div>
                      <CardTitle className="text-2xl font-normal">
                        {value.title}
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-lg leading-relaxed text-slate-500">
                      {value.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Statistics */}
      <section className="border-y border-slate-200 bg-white px-4 py-20 sm:px-6 lg:px-8">
        <motion.div
          className="mx-auto max-w-7xl"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="mb-16 text-center">
            <h2 className="font-outfit mb-4 text-3xl text-brand-navy sm:text-4xl">
              Trusted. Proven. Transformative.
            </h2>
            <p className="mx-auto max-w-3xl text-xl text-slate-500">
              From reliability to grounded AI answers, BankNova delivers
              measurable clarity for modern banking.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {statistics.map((stat) => (
              <motion.div key={stat.label} variants={itemVariants}>
                <Card className="group p-6 text-center transition-all duration-300 hover:scale-[1.03] hover:border-brand/30 hover:shadow-lg">
                  <div className="mb-4 flex justify-center">
                    <div className="rounded-full bg-brand-soft p-3 text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                      {stat.icon}
                    </div>
                  </div>
                  <Counter
                    targetValue={stat.numericValue}
                    suffix={stat.suffix}
                    duration={2500}
                    decimals={stat.decimals ?? 0}
                    className="font-outfit mb-2 text-4xl font-semibold text-brand-navy"
                  />
                  <div className="font-outfit mb-2 text-lg text-slate-700">
                    {stat.label}
                  </div>
                  <div className="text-sm text-slate-500">{stat.description}</div>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Vision + CTA */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <motion.div
          className="mx-auto max-w-7xl text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="mb-12">
            <h2 className="font-outfit mb-6 text-3xl text-brand-navy sm:text-4xl">
              The Future of Personal Banking
            </h2>
            <p className="mx-auto max-w-4xl text-xl leading-relaxed text-slate-500">
              We envision banking where secure money movement and policy-clear
              AI guidance go hand in hand — so every customer can open accounts,
              transfer with confidence, and get cited answers in seconds.
            </p>
          </motion.div>

          <motion.div variants={itemVariants} className="relative inline-block">
            <Card className="max-w-2xl border-slate-200 bg-brand-soft/40 p-8 shadow-sm">
              <Award className="mx-auto mb-4 h-12 w-12 text-brand" />
              <h3 className="font-outfit mb-4 text-2xl font-semibold text-brand-navy">
                Ready to bank with clarity?
              </h3>
              <p className="mb-6 text-slate-500">
                Join customers who already move money securely and ask smarter
                questions with BankNova Concierge.
              </p>
              <div className="flex flex-col justify-center gap-4 sm:flex-row">
                <Button
                  size="lg"
                  className="group rounded-sm px-8 text-base"
                  onClick={() =>
                    setLocation(user ? homePathFor(user) : "/register")
                  }
                >
                  {user ? "Go to Dashboard" : "Get Started Free"}
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-sm px-8 text-base"
                  onClick={() => setLocation("/assistant")}
                >
                  <MessageSquare className="h-5 w-5" />
                  Ask Our AI
                </Button>
              </div>
            </Card>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="mt-12 flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-sm text-slate-500"
          >
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle className="h-4 w-4 text-brand-green" />
              No credit card required
            </span>
            <span className="hidden sm:inline">•</span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle className="h-4 w-4 text-brand-green" />
              Data stays private
            </span>
            <span className="hidden sm:inline">•</span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle className="h-4 w-4 text-brand-green" />
              Start in seconds
            </span>
          </motion.div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
