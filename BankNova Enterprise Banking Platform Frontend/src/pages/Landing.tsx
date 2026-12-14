import { useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useLocation } from "wouter";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Brain,
  Calculator,
  CheckCircle2,
  Eye,
  Landmark,
  Lock,
  MessageSquare,
  PieChart,
  Shield,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
  Zap,
} from "lucide-react";
import { BorderBeam } from "@/components/lightswind/border-beam";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Counter from "@/components/ui/Counter";
import { FlipText, RotatingWords } from "@/components/ui/flip-text";
import { useAuth } from "@/context/AuthContext";
import {
  useScrollAnimation,
  useStaggerAnimation,
} from "@/hooks/useScrollAnimation";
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

const trustLogos = [
  {
    id: "ledger",
    label: "Ledger",
    mark: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <rect x="3" y="4" width="11" height="5" rx="1.5" fill="currentColor" />
        <rect x="3" y="11" width="18" height="4.5" rx="1.5" fill="currentColor" opacity="0.65" />
        <rect x="10" y="17.5" width="11" height="3.5" rx="1.5" fill="currentColor" opacity="0.35" />
      </svg>
    ),
  },
  {
    id: "clearpay",
    label: "ClearPay",
    mark: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <circle cx="9.5" cy="12" r="5.5" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="14.5" cy="12" r="5.5" fill="currentColor" opacity="0.25" stroke="currentColor" strokeWidth="2.2" />
      </svg>
    ),
  },
  {
    id: "northstar",
    label: "Northstar",
    mark: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path
          d="M12 2.5L14.3 9.7L21.5 12L14.3 14.3L12 21.5L9.7 14.3L2.5 12L9.7 9.7L12 2.5Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    id: "apex",
    label: "Apex Bank",
    mark: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path d="M12 3.5L21 19.5H16.2L12 11.8L7.8 19.5H3L12 3.5Z" fill="currentColor" />
        <path d="M9.6 19.5L12 15.2L14.4 19.5H9.6Z" fill="currentColor" opacity="0.45" />
      </svg>
    ),
  },
  {
    id: "orbit",
    label: "Orbit Pay",
    mark: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <ellipse
          cx="12"
          cy="12"
          rx="9.5"
          ry="4.2"
          transform="rotate(-24 12 12)"
          stroke="currentColor"
          strokeWidth="2"
        />
        <circle cx="12" cy="12" r="3" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: "harbor",
    label: "Harbor",
    mark: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path
          d="M5 18.5V10.5C5 6.91 8.13 4 12 4C15.87 4 19 6.91 19 10.5V18.5"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M9 18.5V11.5C9 9.84 10.34 8.5 12 8.5C13.66 8.5 15 9.84 15 11.5V18.5"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path d="M3.5 18.5H20.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "volt",
    label: "Volt Finance",
    mark: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path d="M13.5 2.5L4.5 13.5H11.5L10.5 21.5L19.5 10.5H12.5L13.5 2.5Z" fill="currentColor" />
      </svg>
    ),
  },
];

const statistics = [
  {
    numericValue: 120000,
    suffix: "+",
    label: "Accounts Opened",
    icon: <Wallet className="h-5 w-5" />,
    description: "Savings & current under management",
  },
  {
    numericValue: 850000,
    suffix: "+",
    label: "Transfers Settled",
    icon: <BarChart3 className="h-5 w-5" />,
    description: "Saga-backed money movement",
  },
  {
    numericValue: 99,
    suffix: "%",
    label: "Uptime Target",
    icon: <Target className="h-5 w-5" />,
    description: "Gateway & core services",
  },
  {
    numericValue: 45000,
    suffix: "+",
    label: "AI Answers Grounded",
    icon: <Brain className="h-5 w-5" />,
    description: "RAG citations from BankNova policy",
  },
];

export default function LandingPage() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  // Signed-in users never see the marketing home; send them to their workspace.
  useEffect(() => {
    if (!loading && user) setLocation(homePathFor(user));
  }, [loading, user, setLocation]);

  const logosContainerAnim = useScrollAnimation({ animationType: "fadeIn" });
  const featureStagger = useStaggerAnimation();
  const beliefsSectionAnim = useScrollAnimation({ animationType: "fadeIn" });
  const beliefsStagger = useStaggerAnimation();
  const howItWorksAnim = useScrollAnimation({ animationType: "fadeIn" });
  const stepsStagger = useStaggerAnimation();
  const useCasesAnim = useScrollAnimation({ animationType: "fadeIn" });
  const useCasesStagger = useStaggerAnimation();
  const ctaAnim = useScrollAnimation({ animationType: "slideUp" });

  const dashboardHref = user ? homePathFor(user) : "/register";
  const assistantHref = user ? "/assistant" : "/register";

  if (loading || user) {
    return <div className="min-h-screen bg-background" />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Executive 2-Column Hero */}
      <section className="relative overflow-hidden px-4 pb-20 pt-14 sm:px-6 lg:px-8 lg:pb-28 lg:pt-20">
        <div className="pointer-events-none absolute inset-0 hero-gradient" />
        <div className="pointer-events-none absolute inset-0 financial-grid-bg opacity-60" />

        <motion.div
          className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-12"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          {/* Left Copy */}
          <motion.div variants={itemVariants} className="lg:col-span-6">
            <div className="relative mb-6 inline-flex items-center rounded-full border border-slate-200/90 bg-white/95 px-4 py-2 text-xs font-semibold text-brand-navy shadow-xs backdrop-blur sm:text-sm">
              <Sparkles className="mr-2 h-4 w-4 text-brand" />
              Enterprise Banking + Policy-Grounded RAG AI
              <BorderBeam
                duration={9}
                colorFrom="#0B5CAD"
                colorTo="#1A6FDB"
                borderThickness={2}
              />
            </div>

            <h1 className="font-outfit text-4xl font-semibold tracking-tight text-brand-navy sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
              Modern banking built for
              <span className="mt-1.5 block bg-gradient-to-r from-brand to-brand-premium bg-clip-text text-transparent">
                clarity &amp; speed.
              </span>
            </h1>
            <div className="mt-4 font-outfit text-2xl font-semibold tracking-tight text-brand-navy sm:text-3xl">
              Engineered for&nbsp;
              <RotatingWords
                words={[
                  "Smart Decisions.",
                  "Trusted Transfers.",
                  "Policy-Grounded AI.",
                  "Everyday Clarity.",
                ]}
                className="text-brand"
              />
            </div>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              BankNova unifies savings & current accounts, saga-orchestrated
              transfers, loans, and real-time alerts behind an enterprise API
              gateway — paired with an AI Concierge that cites official policy
              documents.
            </p>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <Button
                size="lg"
                className="group px-7"
                onClick={() => setLocation(dashboardHref)}
              >
                {user ? "Open Dashboard" : "Open an Account"}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="group px-7"
                onClick={() => setLocation(assistantHref)}
              >
                <Sparkles className="h-4 w-4 text-brand" />
                {user ? "Ask AI Concierge" : "Try AI Concierge"}
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-brand-green" />
                JWT & Google OAuth 2.0
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-brand" />
                Kafka Saga Ledger
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-brand-green" />
                Verified RAG Citations
              </span>
            </div>
          </motion.div>

          {/* Right Realistic Banking Preview */}
          <motion.div variants={itemVariants} className="lg:col-span-6">
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-brand/15 via-sky-200/20 to-teal-300/20 blur-2xl" />

              <div className="relative space-y-4">
                {/* Virtual BankNova Card */}
                <div className="bank-card-navy relative overflow-hidden rounded-3xl p-6 text-white shadow-bank-card sm:p-7">
                  <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-sky-400/20 blur-2xl" />
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-sky-200/80">
                        BankNova Private Savings
                      </p>
                      <p className="mt-2 font-outfit text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">
                        ₹4,82,950.00
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-[11px] font-semibold text-emerald-200">
                      ACTIVE
                    </span>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-sky-100/80">
                    <span className="font-mono tracking-wider">
                      BN10 •••• •••• 8842
                    </span>
                    <span className="font-medium text-white/90">
                      Instant Saga Transfers
                    </span>
                  </div>
                </div>

                {/* Elevated Activity + AI Preview Row */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-elevated backdrop-blur">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">
                        Recent Settlement
                      </span>
                      <Badge variant="success" className="text-[10px]">
                        COMPLETED
                      </Badge>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-soft text-brand">
                          <ArrowUpRight className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-brand-navy">
                            Rent & Escrow
                          </p>
                          <p className="font-mono text-[10px] text-slate-400">
                            TXN-90214
                          </p>
                        </div>
                      </div>
                      <span className="font-outfit text-sm font-semibold text-brand-navy tabular-nums">
                        ₹24,500
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-brand/20 bg-white/95 p-4 shadow-elevated backdrop-blur">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-navy text-sky-200">
                        <Brain className="h-3.5 w-3.5" />
                      </div>
                      <span className="text-xs font-semibold text-brand-navy">
                        AI Concierge
                      </span>
                      <span className="ml-auto h-2 w-2 rounded-full bg-emerald-500" />
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                      “Daily transfer limit is{" "}
                      <strong className="text-brand-navy">₹1,00,000</strong> for
                      verified accounts.”
                    </p>
                    <p className="mt-1.5 font-mono text-[10px] font-medium text-brand">
                      [1] transfer-limits-policy.md
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Trusted By Marquee */}
      <motion.section
        ref={logosContainerAnim.ref}
        variants={logosContainerAnim.variants}
        initial={logosContainerAnim.initial}
        animate={logosContainerAnim.animate}
        className="border-y border-slate-200/80 bg-white py-10"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-stretch gap-6 overflow-hidden lg:flex-row lg:items-center lg:gap-8">
            <div className="shrink-0 text-center lg:text-left">
              <p className="font-outfit text-sm font-semibold uppercase tracking-wider text-slate-400">
                Trusted by modern
              </p>
              <p className="font-outfit text-base font-semibold text-brand-navy">
                financial teams worldwide
              </p>
            </div>
            <div className="hidden h-12 w-px shrink-0 bg-slate-200 lg:block" />
            <div className="min-w-0 flex-1 overflow-hidden">
              <div className="flex w-max items-center gap-10 animate-scroll lg:gap-14">
                {[...trustLogos, ...trustLogos].map((logo, index) => (
                  <div
                    key={`${logo.id}-${index}`}
                    className="flex shrink-0 items-center gap-2.5 text-slate-400 transition-colors hover:text-brand-navy"
                    role="img"
                    aria-label={logo.label}
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/90 bg-slate-50 text-brand shadow-xs">
                      {logo.mark}
                    </div>
                    <span className="font-outfit text-base font-medium tracking-wide whitespace-nowrap">
                      {logo.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Feature Showcases */}
      <motion.section
        ref={featureStagger.container.ref}
        variants={featureStagger.container.variants}
        initial={featureStagger.container.initial}
        animate={featureStagger.container.animate}
        className="py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl space-y-24 px-4 sm:px-6 lg:px-8">
          {/* Showcase 1 */}
          <motion.div
            variants={featureStagger.item.variants}
            className="grid items-center gap-12 lg:grid-cols-2"
          >
            <div>
              <Badge variant="default" className="mb-4">
                Core Banking
              </Badge>
              <h2 className="font-outfit text-3xl font-semibold tracking-tight text-brand-navy sm:text-4xl">
                Open accounts and move money with confidence
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-slate-500">
                Register once, open savings or current accounts, and execute
                transfers with Kafka-backed saga reliability — so every debit
                and credit settles consistently across microservices.
              </p>
              <div className="mt-6 space-y-3.5">
                {[
                  { icon: Wallet, text: "Instant Savings & Current account opening" },
                  { icon: Landmark, text: "Saga-orchestrated atomic money movement" },
                  { icon: Eye, text: "Real-time balances, privacy toggle & status tracking" },
                ].map((row) => (
                  <div key={row.text} className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand">
                      <row.icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-medium text-slate-600">
                      {row.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-gradient-to-br from-brand-soft/80 to-white p-6 shadow-card sm:p-8">
              <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Active Accounts
                  </span>
                  <Badge variant="success">2 Active</Badge>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3.5">
                  <div>
                    <p className="font-outfit text-sm font-semibold text-brand-navy">
                      Primary Savings
                    </p>
                    <p className="font-mono text-xs text-slate-400">BN100048291</p>
                  </div>
                  <p className="font-outfit text-base font-semibold text-brand tabular-nums">
                    ₹3,24,500.00
                  </p>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3.5">
                  <div>
                    <p className="font-outfit text-sm font-semibold text-brand-navy">
                      Business Current
                    </p>
                    <p className="font-mono text-xs text-slate-400">BN200091844</p>
                  </div>
                  <p className="font-outfit text-base font-semibold text-brand-green tabular-nums">
                    ₹1,58,450.00
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Showcase 2 */}
          <motion.div
            variants={featureStagger.item.variants}
            className="grid items-center gap-12 lg:grid-cols-2"
          >
            <div className="lg:order-2">
              <Badge variant="default" className="mb-4">
                Financial Visibility
              </Badge>
              <h2 className="font-outfit text-3xl font-semibold tracking-tight text-brand-navy sm:text-4xl">
                Visualize your complete financial health
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-slate-500">
                Track balances, transfer velocity, loan underwriting status, and
                real-time alerts in one executive dashboard designed for clarity.
              </p>
              <div className="mt-6 space-y-3.5">
                {[
                  { icon: PieChart, text: "Portfolio balance & account mix at a glance" },
                  { icon: BarChart3, text: "Searchable transfer ledger & settlement states" },
                  { icon: TrendingUp, text: "Built-in EMI estimator & loan portfolio tracking" },
                ].map((row) => (
                  <div key={row.text} className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand">
                      <row.icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-medium text-slate-600">
                      {row.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:order-1">
              <div className="rounded-3xl border border-slate-200/80 bg-gradient-to-br from-brand-soft/70 via-slate-50 to-white p-5 shadow-card sm:p-7">
                <div className="space-y-4">
                  {/* Weekly Settlement Bar Chart */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-medium text-slate-400">
                          Monthly Settlement Activity
                        </p>
                        <p className="mt-1 font-outfit text-2xl font-semibold text-brand-navy tabular-nums">
                          ₹6,42,000
                        </p>
                      </div>
                      <Badge variant="default">+14.2% MoM</Badge>
                    </div>

                    <div className="mt-5 grid h-36 grid-cols-7 items-end gap-2.5 border-b border-slate-100 pb-2">
                      {[
                        { day: "Mon", pct: 44, val: "₹62k" },
                        { day: "Tue", pct: 68, val: "₹94k" },
                        { day: "Wed", pct: 52, val: "₹74k" },
                        { day: "Thu", pct: 82, val: "₹1.1L" },
                        { day: "Fri", pct: 64, val: "₹88k" },
                        { day: "Sat", pct: 95, val: "₹1.3L" },
                        { day: "Sun", pct: 76, val: "₹84k" },
                      ].map((bar) => (
                        <div
                          key={bar.day}
                          className="group flex h-full flex-col items-center justify-end gap-1.5"
                        >
                          <span className="text-[10px] font-medium text-slate-400 opacity-0 transition-opacity group-hover:opacity-100">
                            {bar.val}
                          </span>
                          <div className="flex h-24 w-full items-end">
                            <div
                              className="w-full rounded-t-lg bg-gradient-to-t from-brand-premium via-brand to-sky-400 transition-all duration-300 group-hover:brightness-110"
                              style={{ height: `${bar.pct}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-medium text-slate-500">
                            {bar.day}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Secondary Mini Graphs: Balance Trend Sparkline + Account Mix */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-500">
                          Balance Trend
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-brand">
                          6M
                        </span>
                      </div>
                      <svg
                        viewBox="0 0 180 56"
                        className="mt-3 h-14 w-full overflow-visible"
                        aria-label="Balance growth trend"
                      >
                        <defs>
                          <linearGradient id="bnTrendFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#0B5CAD" stopOpacity="0.24" />
                            <stop offset="100%" stopColor="#0B5CAD" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M0 44 C26 40, 42 32, 66 34 C90 36, 112 18, 138 16 C156 14, 168 8, 180 6 L180 56 L0 56 Z"
                          fill="url(#bnTrendFill)"
                        />
                        <path
                          d="M0 44 C26 40, 42 32, 66 34 C90 36, 112 18, 138 16 C156 14, 168 8, 180 6"
                          fill="none"
                          stroke="#0B5CAD"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        <circle cx="180" cy="6" r="3.5" fill="#003B70" />
                      </svg>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-500">
                          Account Mix
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-brand-navy">
                          ₹4.82L
                        </span>
                      </div>
                      <div className="mt-3 space-y-2.5">
                        <div>
                          <div className="mb-1 flex justify-between text-[11px]">
                            <span className="font-medium text-brand-navy">Savings</span>
                            <span className="font-mono text-slate-500">67%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full w-[67%] rounded-full bg-brand" />
                          </div>
                        </div>
                        <div>
                          <div className="mb-1 flex justify-between text-[11px]">
                            <span className="font-medium text-brand-navy">Current</span>
                            <span className="font-mono text-slate-500">33%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full w-[33%] rounded-full bg-brand-navy" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Showcase 3: AI Concierge */}
          <motion.div
            variants={featureStagger.item.variants}
            className="grid items-center gap-12 lg:grid-cols-2"
          >
            <div>
              <Badge variant="navy" className="mb-4">
                RAG AI Concierge
              </Badge>
              <h2 className="font-outfit text-3xl font-semibold tracking-tight text-brand-navy sm:text-4xl">
                Chat with your policy-grounded banking advisor
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-slate-500">
                BankNova Concierge uses retrieval-augmented generation (RAG) to
                answer fee schedules, transfer limits, loan FAQs, and KYC
                questions — with verifiable policy citations every time.
              </p>
              <div className="mt-6 space-y-3.5">
                {[
                  { icon: MessageSquare, text: "Conversational guidance tailored to banking" },
                  { icon: BookOpen, text: "Grounded directly in official fee & limit docs" },
                  { icon: Shield, text: "Explicit source citations — zero generic guesswork" },
                ].map((row) => (
                  <div key={row.text} className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-brand-navy">
                      <row.icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-medium text-slate-600">
                      {row.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-100/80 to-brand-soft/60 p-6 shadow-card sm:p-8">
              <div className="space-y-3.5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div className="flex justify-end">
                  <div className="rounded-2xl rounded-br-sm bg-brand px-3.5 py-2 text-xs font-medium text-white shadow-xs">
                    What is my daily transfer limit?
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-navy text-sky-200">
                    <Brain className="h-4 w-4" />
                  </div>
                  <div className="flex-1 rounded-2xl rounded-tl-sm border border-slate-200/80 bg-slate-50/70 p-3.5">
                    <div className="mb-1.5 flex items-center gap-2">
                      <span className="text-xs font-semibold text-brand-navy">
                        Concierge
                      </span>
                      <Badge variant="success" className="px-2 py-0 text-[10px]">
                        Policy Verified
                      </Badge>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600">
                      Verified BankNova customers have a daily outbound transfer
                      limit of <strong className="text-brand-navy">₹1,00,000</strong>{" "}
                      across savings accounts.
                    </p>
                    <div className="mt-2.5 rounded-lg border border-slate-200 border-l-2 border-l-brand bg-white px-2.5 py-1.5 text-[11px]">
                      <p className="font-semibold text-brand">
                        [1] Transfer Limits Policy
                      </p>
                      <p className="text-slate-400">
                        Section 2.1 — Standard KYC verified daily cap…
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* What we believe */}
      <motion.section
        ref={beliefsSectionAnim.ref}
        variants={beliefsSectionAnim.variants}
        initial={beliefsSectionAnim.initial}
        animate={beliefsSectionAnim.animate}
        className="border-t border-slate-200/80 bg-white py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14 text-center">
            <Badge variant="default" className="mb-3">
              Our Philosophy
            </Badge>
            <h2 className="font-outfit text-3xl font-semibold text-brand-navy sm:text-4xl">
              Built on <FlipText className="text-brand">banking-grade</FlipText> principles
            </h2>
          </div>

          <motion.div
            ref={beliefsStagger.container.ref}
            variants={beliefsStagger.container.variants}
            initial={beliefsStagger.container.initial}
            animate={beliefsStagger.container.animate}
            className="grid gap-8 md:grid-cols-3"
          >
            {[
              {
                title: "Clarity should be universal",
                desc: "Everyone deserves clear answers on fees, limits, and products — not buried PDFs.",
                points: [
                  "RAG AI democratizes policy expertise",
                  "Simple tools for complex money moves",
                ],
              },
              {
                title: "Reliable systems build trust",
                desc: "Transfers and balances must settle accurately every single time.",
                points: [
                  "Saga orchestration across microservices",
                  "JWT + OAuth 2.0 security by default",
                ],
              },
              {
                title: "Privacy is non-negotiable",
                desc: "Your financial data stays protected behind enterprise controls.",
                points: [
                  "Strict role-based customer & admin isolation",
                  "Zero selling of personal financial data",
                ],
              },
            ].map((belief) => (
              <motion.div
                key={belief.title}
                variants={beliefsStagger.item.variants}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6"
              >
                <h3 className="font-outfit text-lg font-semibold text-brand-navy">
                  {belief.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {belief.desc}
                </p>
                <ul className="mt-4 space-y-2 text-sm text-slate-600">
                  {belief.points.map((point) => (
                    <li key={point} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-green" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* How it works */}
      <motion.section
        ref={howItWorksAnim.ref}
        variants={howItWorksAnim.variants}
        initial={howItWorksAnim.initial}
        animate={howItWorksAnim.animate}
        className="py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14 text-center">
            <h2 className="font-outfit text-3xl font-semibold text-brand-navy sm:text-4xl">
              Three <FlipText className="text-brand">steps</FlipText>. One{" "}
              <FlipText className="text-brand" delay={220}>
                unified platform
              </FlipText>
              .
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base text-slate-500 sm:text-lg">
              Streamlined digital onboarding designed for speed and security.
            </p>
          </div>

          <motion.div
            ref={stepsStagger.container.ref}
            variants={stepsStagger.container.variants}
            initial={stepsStagger.container.initial}
            animate={stepsStagger.container.animate}
            className="grid gap-6 md:grid-cols-3"
          >
            {[
              {
                step: "01",
                icon: ShieldCheck,
                color: "#0B5CAD",
                bg: "bg-brand-soft",
                title: "Create your profile",
                desc: "Register with email or Sign in with Google, then access your encrypted dashboard.",
              },
              {
                step: "02",
                icon: Wallet,
                color: "#0D9488",
                bg: "bg-teal-50",
                title: "Bank with confidence",
                desc: "Open accounts, deposit funds, apply for loans, and transfer with saga reliability.",
              },
              {
                step: "03",
                icon: Brain,
                color: "#003B70",
                bg: "bg-slate-100",
                title: "Ask the AI Concierge",
                desc: "Get RAG-grounded answers on fees, limits, loans, and KYC — with citations.",
              },
            ].map((step) => (
              <motion.div
                key={step.title}
                variants={stepsStagger.item.variants}
                className="rounded-2xl border border-slate-200/80 bg-white p-7 text-center shadow-card"
              >
                <div className="mb-4 flex items-center justify-center">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${step.bg}`}
                  >
                    <step.icon className="h-7 w-7" style={{ color: step.color }} />
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-brand">
                  STEP {step.step}
                </span>
                <h3 className="mt-1.5 font-outfit text-xl font-semibold text-brand-navy">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* Impact by the Numbers */}
      <section className="border-y border-slate-200/80 bg-white px-4 py-20 sm:px-6 lg:px-8">
        <motion.div
          className="mx-auto max-w-7xl"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="mb-14 text-center">
            <h2 className="font-outfit text-3xl font-semibold text-brand-navy sm:text-4xl">
              Impact by the Numbers
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base text-slate-500 sm:text-lg">
              Enterprise scale from customers who bank — and ask smarter
              questions — with BankNova.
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

      {/* Capabilities Grid */}
      <motion.section
        ref={useCasesAnim.ref}
        variants={useCasesAnim.variants}
        initial={useCasesAnim.initial}
        animate={useCasesAnim.animate}
        className="py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14 text-center">
            <h2 className="font-outfit text-3xl font-semibold text-brand-navy sm:text-4xl">
              Built for every <FlipText className="text-brand">financial goal</FlipText>
            </h2>
            <p className="mt-3 text-base text-slate-500 sm:text-lg">
              Whether you are saving, transferring, borrowing, or verifying policy.
            </p>
          </div>

          <motion.div
            ref={useCasesStagger.container.ref}
            variants={useCasesStagger.container.variants}
            initial={useCasesStagger.container.initial}
            animate={useCasesStagger.container.animate}
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {[
              {
                icon: Calculator,
                title: "Everyday banking",
                desc: "Open accounts, monitor balances, and manage deposits in one clean workspace.",
              },
              {
                icon: Landmark,
                title: "Reliable transfers",
                desc: "Move money with Kafka saga orchestration and transparent settlement statuses.",
              },
              {
                icon: Target,
                title: "Loan clarity",
                desc: "Estimate monthly EMIs, submit applications, and track underwriting live.",
              },
              {
                icon: Brain,
                title: "RAG AI Concierge",
                desc: "Policy-grounded answers on fees, KYC, and transfer limits with citations.",
              },
              {
                icon: ShieldCheck,
                title: "Enterprise security",
                desc: "JWT sessions, refresh tokens, audit logging, and Sign in with Google.",
              },
              {
                icon: Zap,
                title: "Instant insights",
                desc: "Get verified policy answers in seconds instead of digging through manuals.",
              },
            ].map((item) => (
              <motion.div key={item.title} variants={useCasesStagger.item.variants}>
                <Card className="feature-card-dark h-full p-6">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-outfit text-lg font-semibold text-brand-navy">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    {item.desc}
                  </p>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* Final Executive CTA */}
      <motion.section
        ref={ctaAnim.ref}
        variants={ctaAnim.variants}
        initial={ctaAnim.initial}
        animate={ctaAnim.animate}
        className="px-4 pb-20 sm:px-6 lg:px-8"
      >
        <div className="bank-card-navy mx-auto max-w-6xl overflow-hidden rounded-3xl px-6 py-14 text-center text-white shadow-bank-card sm:px-12 sm:py-16">
          <h2 className="font-outfit text-3xl font-semibold tracking-tight sm:text-4xl">
            Take control of your finances today
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-sky-100/80 sm:text-lg">
            Join customers who bank securely and get verifiable, policy-grounded
            answers from BankNova Concierge.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <Button
              size="lg"
              className="bg-white px-8 text-brand-navy hover:bg-sky-50"
              onClick={() => setLocation(dashboardHref)}
            >
              {user ? "Explore Dashboard" : "Open an Account"}
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              size="lg"
              variant="secondary"
              className="border-white/20 bg-white/10 px-8 text-white hover:bg-white/20 hover:text-white"
              onClick={() => setLocation(assistantHref)}
            >
              <Sparkles className="h-4 w-4 text-sky-300" />
              {user ? "Open AI Concierge" : "Try AI Concierge"}
            </Button>
          </div>
          {!user && (
            <p className="mt-6 text-sm text-sky-200/75">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-white underline-offset-4 hover:underline">
                Sign in
              </Link>
            </p>
          )}
        </div>
      </motion.section>

      <Footer />
    </div>
  );
}
