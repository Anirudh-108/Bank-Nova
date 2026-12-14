import { useEffect } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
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
import { FlipText, RotatingWords } from "@/components/ui/flip-text";
import { useAuth } from "@/context/AuthContext";
import { homePathFor } from "@/lib/authPaths";
import Footer from "@/pages/Footer";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

const coreValues = [
  {
    icon: <Brain className="h-6 w-6" />,
    title: "Innovation",
    description:
      "Leveraging RAG AI and modern banking microservices to transform how customers understand products, fees, and money moves.",
    color: "#0B5CAD",
  },
  {
    icon: <Lock className="h-6 w-6" />,
    title: "Privacy",
    description:
      "Your banking data stays protected behind JWT sessions, role-based access, and enterprise-grade gateway controls.",
    color: "#0D9488",
  },
  {
    icon: <Globe className="h-6 w-6" />,
    title: "Accessibility",
    description:
      "Making policy clarity and everyday banking accessible — whether you are opening an account or asking the Concierge.",
    color: "#003B70",
  },
  {
    icon: <Lightbulb className="h-6 w-6" />,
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
    icon: <Users className="h-5 w-5" />,
    description: "Trust BankNova with everyday banking",
  },
  {
    numericValue: 45000,
    suffix: "+",
    label: "AI Answers Grounded",
    icon: <BarChart3 className="h-5 w-5" />,
    description: "RAG citations from BankNova policy",
  },
  {
    numericValue: 99.2,
    suffix: "%",
    label: "Service Reliability",
    icon: <Target className="h-5 w-5" />,
    description: "Across gateway and core services",
    decimals: 1,
  },
  {
    numericValue: 850000,
    suffix: "+",
    label: "Transfers Settled",
    icon: <TrendingUp className="h-5 w-5" />,
    description: "Saga-backed money movement",
  },
];

const journeyMilestones = [
  {
    year: "2023",
    title: "The Vision",
    description:
      "Recognized the need for a unified enterprise banking platform with clear, trustworthy digital experiences.",
    icon: <Eye className="h-4 w-4" />,
  },
  {
    year: "2024",
    title: "Core Platform",
    description:
      "Built accounts, transfers, loans, and notifications behind a secure API gateway with Kafka saga reliability.",
    icon: <Brain className="h-4 w-4" />,
  },
  {
    year: "2025",
    title: "RAG AI Concierge",
    description:
      "Added policy-grounded AI so customers get cited answers on fees, limits, loans, and KYC — not generic chat.",
    icon: <Heart className="h-4 w-4" />,
  },
  {
    year: "2026",
    title: "Scale & Trust",
    description:
      "Empowering customers and admins with secure banking flows and intelligent, document-backed guidance.",
    icon: <Rocket className="h-4 w-4" />,
  },
];

export default function AboutPage() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  // Signed-in users never see the marketing pages; send them to their workspace.
  useEffect(() => {
    if (!loading && user) setLocation(homePathFor(user));
  }, [loading, user, setLocation]);

  if (loading || user) {
    return <div className="min-h-screen bg-background" />;
  }

  return (
    <div className="min-h-screen bg-background">
      <section className="relative overflow-hidden px-4 pb-16 pt-16 sm:px-6 sm:pt-20 lg:px-8">
        <div className="pointer-events-none absolute inset-0 hero-gradient" />
        <div className="pointer-events-none absolute inset-0 financial-grid-bg opacity-50" />

        <motion.div
          className="relative z-10 mx-auto max-w-5xl text-center"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.div variants={itemVariants}>
            <div className="relative mb-6 inline-flex items-center rounded-full border border-slate-200 bg-white/95 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-brand-navy shadow-xs backdrop-blur">
              About BankNova
              <BorderBeam
                duration={9}
                colorFrom="#0B5CAD"
                colorTo="#1A6FDB"
                borderThickness={2}
              />
            </div>

            <h1 className="font-outfit text-3xl font-semibold tracking-tight text-brand-navy sm:text-4xl lg:text-5xl">
              Empowering banking decisions through{" "}
              <span className="mt-2 block text-brand">
                <RotatingWords
                  words={[
                    "AI-Powered Insights.",
                    "Trusted Transfers.",
                    "Policy-Grounded Answers.",
                    "Enterprise Security.",
                  ]}
                  className="text-brand"
                />
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
              We believe everyone deserves clear banking — secure accounts,
              reliable transfers, and answers grounded in real BankNova
              policies. Our platform unifies core banking services with a RAG AI
              Concierge that cites fee schedules, limits, and KYC guidance.
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* Journey */}
      <section className="border-t border-slate-200/80 bg-white px-4 py-20 sm:px-6 lg:px-8">
        <motion.div
          className="mx-auto max-w-7xl"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="mb-14 text-center">
            <h2 className="font-outfit text-3xl font-semibold text-brand-navy sm:text-4xl">
              Our Journey to <FlipText className="text-brand">Trusted Banking</FlipText>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base text-slate-500 sm:text-lg">
              From a vision for clearer money moves to a platform that banks —
              and answers — with confidence.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {journeyMilestones.map((milestone) => (
              <motion.div
                key={`${milestone.year}-${milestone.title}`}
                variants={itemVariants}
              >
                <Card className="feature-card-dark h-full">
                  <CardHeader className="pb-3">
                    <div className="mb-2 flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
                        {milestone.icon}
                      </div>
                      <span className="font-mono text-base font-semibold text-brand">
                        {milestone.year}
                      </span>
                    </div>
                    <CardTitle className="text-lg">{milestone.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-slate-500">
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
          <motion.div variants={itemVariants} className="mb-14 text-center">
            <h2 className="font-outfit text-3xl font-semibold text-brand-navy sm:text-4xl">
              Our <FlipText className="text-brand">Core Values</FlipText>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base text-slate-500 sm:text-lg">
              The principles that guide every service we ship and every answer
              the Concierge returns.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {coreValues.map((value) => (
              <motion.div key={value.title} variants={itemVariants}>
                <Card className="feature-card-dark h-full">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-4">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: `${value.color}16`,
                          color: value.color,
                        }}
                      >
                        {value.icon}
                      </div>
                      <CardTitle className="text-xl">{value.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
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
      <section className="border-y border-slate-200/80 bg-white px-4 py-20 sm:px-6 lg:px-8">
        <motion.div
          className="mx-auto max-w-7xl"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="mb-14 text-center">
            <h2 className="font-outfit text-3xl font-semibold text-brand-navy sm:text-4xl">
              Trusted. Proven. Transformative.
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base text-slate-500 sm:text-lg">
              From reliability to grounded AI answers, BankNova delivers
              measurable clarity for modern banking.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {statistics.map((stat) => (
              <motion.div key={stat.label} variants={itemVariants}>
                <Card className="group p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-elevated">
                  <div className="mb-4 flex justify-center">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                      {stat.icon}
                    </div>
                  </div>
                  <Counter
                    targetValue={stat.numericValue}
                    suffix={stat.suffix}
                    duration={2400}
                    decimals={stat.decimals ?? 0}
                    className="font-outfit mb-1.5 text-3xl font-semibold text-brand-navy tabular-nums sm:text-4xl"
                  />
                  <div className="font-outfit text-base font-semibold text-slate-700">
                    {stat.label}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {stat.description}
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Vision + CTA */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <motion.div
          className="mx-auto max-w-5xl text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="mb-10">
            <h2 className="font-outfit text-3xl font-semibold text-brand-navy sm:text-4xl">
              The Future of Personal Banking
            </h2>
            <p className="mx-auto mt-4 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
              We envision banking where secure money movement and policy-clear
              AI guidance go hand in hand — so every customer can open accounts,
              transfer with confidence, and get cited answers in seconds.
            </p>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="mx-auto max-w-2xl border-slate-200/80 bg-white p-8 shadow-elevated">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="font-outfit text-2xl font-semibold text-brand-navy">
                Ready to bank with clarity?
              </h3>
              <p className="mt-2 text-sm text-slate-500 sm:text-base">
                Join customers who already move money securely and ask smarter
                questions with BankNova Concierge.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <Button
                  size="lg"
                  className="group px-7"
                  onClick={() =>
                    setLocation(user ? homePathFor(user) : "/register")
                  }
                >
                  {user ? "Go to Dashboard" : "Get Started Free"}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="px-7"
                  onClick={() => setLocation("/assistant")}
                >
                  <MessageSquare className="h-4 w-4" />
                  Ask AI Concierge
                </Button>
              </div>
            </Card>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-medium text-slate-500"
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
