import { useEffect } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import {
  ArrowRight,
  Award,
  Brain,
  CheckCircle,
  Eye,
  Globe,
  Heart,
  Lightbulb,
  Lock,
  MessageSquare,
  Rocket,
} from "lucide-react";
import {
  AppleReveal,
  AppleStagger,
  AppleStaggerItem,
  ScrollProgressBar,
} from "@/components/motion/AppleMotion";
import { Button } from "@/components/ui/button";
import Counter from "@/components/ui/Counter";
import { RotatingWords } from "@/components/ui/flip-text";
import { useAuth } from "@/context/AuthContext";
import { APPLE_EASE } from "@/lib/animations";
import { homePathFor } from "@/lib/authPaths";
import Footer from "@/pages/Footer";

const coreValues = [
  {
    icon: <Brain className="h-5 w-5" />,
    title: "Innovation",
    description:
      "Leveraging RAG AI and modern banking microservices to transform how customers understand products, fees, and money moves.",
  },
  {
    icon: <Lock className="h-5 w-5" />,
    title: "Privacy",
    description:
      "Your banking data stays protected behind JWT sessions, role-based access, and enterprise-grade gateway controls.",
  },
  {
    icon: <Globe className="h-5 w-5" />,
    title: "Accessibility",
    description:
      "Making policy clarity and everyday banking accessible — whether you are opening an account or asking the Concierge.",
  },
  {
    icon: <Lightbulb className="h-5 w-5" />,
    title: "Intelligence",
    description:
      "Turning fee schedules, limits, and KYC docs into clear, cited answers you can trust and act on.",
  },
];

const statistics = [
  {
    numericValue: 120000,
    suffix: "+",
    label: "Active Customers",
    description: "Trust BankNova with everyday banking",
  },
  {
    numericValue: 45000,
    suffix: "+",
    label: "AI Answers Grounded",
    description: "RAG citations from BankNova policy",
  },
  {
    numericValue: 99.2,
    suffix: "%",
    label: "Service Reliability",
    description: "Across gateway and core services",
    decimals: 1,
  },
  {
    numericValue: 850000,
    suffix: "+",
    label: "Transfers Settled",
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
    <div className="min-h-screen bg-white text-[#1D1D1F]">
      <ScrollProgressBar />

      {/* Editorial Hero */}
      <section className="hero-gradient relative overflow-hidden px-4 pb-24 pt-20 sm:px-6 sm:pt-28 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: APPLE_EASE }}
            className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0071E3]"
          >
            About BankNova
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.08, ease: APPLE_EASE }}
            className="mt-4 font-display text-4xl font-semibold tracking-[-0.035em] text-[#1D1D1F] sm:text-5xl lg:text-6xl lg:leading-[1.06]"
          >
            Empowering banking decisions through{" "}
            <span className="mt-2 block text-[#0071E3]">
              <RotatingWords
                words={[
                  "AI-Powered Insights.",
                  "Trusted Transfers.",
                  "Policy-Grounded Answers.",
                  "Enterprise Security.",
                ]}
                className="text-[#0071E3]"
              />
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.18, ease: APPLE_EASE }}
            className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-[#6E6E73] sm:text-lg"
          >
            We believe everyone deserves clear banking — secure accounts,
            reliable transfers, and answers grounded in real BankNova policies.
            Our platform unifies core banking services with a RAG AI Concierge
            that cites fee schedules, limits, and KYC guidance.
          </motion.p>
        </div>
      </section>

      {/* Journey Timeline */}
      <section className="apple-bg-surface px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <AppleReveal className="mb-16 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0071E3]">
              Our Story
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#1D1D1F] sm:text-5xl">
              Our Journey to Trusted Banking.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base text-[#6E6E73] sm:text-lg">
              From a vision for clearer money moves to a platform that banks —
              and answers — with confidence.
            </p>
          </AppleReveal>

          <AppleStagger className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {journeyMilestones.map((milestone) => (
              <AppleStaggerItem key={`${milestone.year}-${milestone.title}`}>
                <div className="apple-bento-card flex h-full flex-col p-7">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EBF4FF] text-[#0071E3]">
                      {milestone.icon}
                    </div>
                    <span className="font-mono text-sm font-semibold text-[#0071E3]">
                      {milestone.year}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-xl font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                    {milestone.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#6E6E73]">
                    {milestone.description}
                  </p>
                </div>
              </AppleStaggerItem>
            ))}
          </AppleStagger>
        </div>
      </section>

      {/* Core Values */}
      <section className="apple-bg-light px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <AppleReveal className="mb-16 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0071E3]">
              Principles
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#1D1D1F] sm:text-5xl">
              Our Core Values.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base text-[#6E6E73] sm:text-lg">
              The principles that guide every service we ship and every answer
              the Concierge returns.
            </p>
          </AppleReveal>

          <AppleStagger className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {coreValues.map((value) => (
              <AppleStaggerItem key={value.title}>
                <div className="apple-bento-card h-full bg-[#FBFBFD] p-8">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EBF4FF] text-[#0071E3]">
                      {value.icon}
                    </div>
                    <h3 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F]">
                      {value.title}
                    </h3>
                  </div>
                  <p className="mt-4 text-[15px] leading-relaxed text-[#6E6E73]">
                    {value.description}
                  </p>
                </div>
              </AppleStaggerItem>
            ))}
          </AppleStagger>
        </div>
      </section>

      {/* Monumental Statistics */}
      <section className="apple-bg-dark px-4 py-24 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <AppleReveal className="mb-16 text-center">
            <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">
              Trusted. Proven. Transformative.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base text-[#A1A1A6] sm:text-lg">
              From reliability to grounded AI answers, BankNova delivers
              measurable clarity for modern banking.
            </p>
          </AppleReveal>

          <AppleStagger className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {statistics.map((stat) => (
              <AppleStaggerItem key={stat.label}>
                <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-8 text-center">
                  <Counter
                    targetValue={stat.numericValue}
                    suffix={stat.suffix}
                    duration={2200}
                    decimals={stat.decimals ?? 0}
                    className="font-display text-4xl font-semibold tracking-[-0.04em] text-white tabular-nums sm:text-5xl"
                  />
                  <div className="mt-3 text-base font-semibold text-white">
                    {stat.label}
                  </div>
                  <div className="mt-1 text-xs text-[#A1A1A6]">
                    {stat.description}
                  </div>
                </div>
              </AppleStaggerItem>
            ))}
          </AppleStagger>
        </div>
      </section>

      {/* Vision + CTA */}
      <section className="apple-bg-light px-4 py-24 sm:px-6 lg:px-8">
        <AppleReveal className="mx-auto max-w-4xl text-center">
          <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#1D1D1F] sm:text-5xl">
            The Future of Personal Banking.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#6E6E73] sm:text-lg">
            We envision banking where secure money movement and policy-clear AI
            guidance go hand in hand — so every customer can open accounts,
            transfer with confidence, and get cited answers in seconds.
          </p>

          <div className="mx-auto mt-12 max-w-2xl rounded-[32px] border border-black/[0.06] bg-[#F5F5F7] p-9 sm:p-11">
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#0071E3] shadow-xs">
              <Award className="h-5 w-5" />
            </div>
            <h3 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F]">
              Ready to bank with clarity?
            </h3>
            <p className="mt-2.5 text-sm text-[#6E6E73] sm:text-base">
              Join customers who already move money securely and ask smarter
              questions with BankNova Concierge.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Button
                size="lg"
                className="group px-7"
                onClick={() =>
                  setLocation(user ? homePathFor(user) : "/register")
                }
              >
                {user ? "Go to Dashboard" : "Get Started Free"}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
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
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-[#86868B]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle className="h-4 w-4 text-emerald-600" />
              No credit card required
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle className="h-4 w-4 text-emerald-600" />
              Data stays private
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle className="h-4 w-4 text-emerald-600" />
              Start in seconds
            </span>
          </div>
        </AppleReveal>
      </section>

      <Footer />
    </div>
  );
}
