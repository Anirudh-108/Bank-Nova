import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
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
import {
  AppleReveal,
  AppleStagger,
  AppleStaggerItem,
  ParallaxStage,
  ScrollProgressBar,
} from "@/components/motion/AppleMotion";
import { BorderBeam } from "@/components/lightswind/border-beam";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Counter from "@/components/ui/Counter";
import { RotatingWords } from "@/components/ui/flip-text";
import { useAuth } from "@/context/AuthContext";
import { APPLE_EASE } from "@/lib/animations";
import { homePathFor } from "@/lib/authPaths";
import { cn } from "@/lib/utils";
import Footer from "@/pages/Footer";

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
    description: "Savings & current under management",
  },
  {
    numericValue: 850000,
    suffix: "+",
    label: "Transfers Settled",
    description: "Saga-backed atomic money movement",
  },
  {
    numericValue: 99,
    suffix: "%",
    label: "Uptime Target",
    description: "Gateway & core microservices",
  },
  {
    numericValue: 45000,
    suffix: "+",
    label: "AI Answers Grounded",
    description: "RAG citations from BankNova policy",
  },
];

const storyChapters = [
  {
    id: "banking",
    eyebrow: "01 · Core Banking",
    title: "Open accounts and move money with effortless precision.",
    description:
      "Register once, open savings or current accounts instantly, and execute transfers with Kafka-backed saga reliability — so every debit and credit settles atomically.",
    points: [
      { icon: Wallet, text: "Instant Savings & Current account provisioning" },
      { icon: Landmark, text: "Saga-orchestrated atomic money movement" },
      { icon: Eye, text: "Real-time balances, privacy toggle & status tracking" },
    ],
  },
  {
    id: "visibility",
    eyebrow: "02 · Financial Visibility",
    title: "See your entire financial world in one serene view.",
    description:
      "Track cash flow velocity, account mix, loan underwriting status, and real-time notifications inside an executive dashboard crafted for total clarity.",
    points: [
      { icon: PieChart, text: "Portfolio balance & account mix at a glance" },
      { icon: BarChart3, text: "Searchable transfer ledger & CSV statements" },
      { icon: TrendingUp, text: "Live EMI estimator & loan portfolio tracking" },
    ],
  },
  {
    id: "concierge",
    eyebrow: "03 · RAG AI Concierge",
    title: "Intelligence grounded in official banking policy.",
    description:
      "BankNova Concierge uses retrieval-augmented generation (RAG) to answer fee schedules, transfer limits, loan FAQs, and KYC questions — citing verified documents every time.",
    points: [
      { icon: MessageSquare, text: "Conversational guidance tailored to banking" },
      { icon: BookOpen, text: "Grounded directly in official fee & limit docs" },
      { icon: Shield, text: "Explicit source citations — zero generic guesswork" },
    ],
  },
] as const;

export default function LandingPage() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [activeChapter, setActiveChapter] = useState(0);

  // Signed-in users never see the marketing home; send them to their workspace.
  useEffect(() => {
    if (!loading && user) setLocation(homePathFor(user));
  }, [loading, user, setLocation]);

  const dashboardHref = user ? homePathFor(user) : "/register";
  const assistantHref = user ? "/assistant" : "/register";

  if (loading || user) {
    return <div className="min-h-screen bg-background" />;
  }

  return (
    <div className="min-h-screen bg-white text-[#1D1D1F]">
      <ScrollProgressBar />

      {/* ACT 1 — Minimalist Apple-Style Centerpiece Hero */}
      <section className="hero-gradient relative overflow-hidden px-4 pb-24 pt-16 sm:px-6 sm:pt-24 lg:px-8 lg:pb-32 lg:pt-28">
        {/* Subtle Apple-style soft ambient light blooms */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -left-24 top-20 h-80 w-80 rounded-full bg-[#0071E3]/[0.07] blur-3xl" />
          <div className="absolute -right-24 top-12 h-96 w-96 rounded-full bg-[#818CF8]/[0.08] blur-3xl" />
        </div>
        <div className="relative z-10 mx-auto max-w-5xl text-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, ease: APPLE_EASE }}
            className="group relative mb-7 inline-flex items-center gap-2.5 rounded-full border border-[#0071E3]/15 bg-white/90 py-1.5 pl-2 pr-4 text-xs font-medium tracking-[-0.01em] text-[#1D1D1F] shadow-[0_4px_20px_-4px_rgba(0,113,227,0.14),0_1px_2px_rgba(0,0,0,0.04)] backdrop-blur-xl transition-[border-color,box-shadow] duration-300 hover:border-[#0071E3]/30 hover:shadow-[0_8px_24px_-4px_rgba(0,113,227,0.22)]"
          >
            <BorderBeam
              duration={4.5}
              borderThickness={1.5}
              colorFrom="#0071E3"
              colorTo="#38BDF8"
            />
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[#0071E3]/15 to-[#38BDF8]/15 text-[#0071E3] ring-1 ring-[#0071E3]/20">
              <Sparkles className="h-3 w-3" />
            </span>
            <span className="font-semibold text-[#1D1D1F]">
              Enterprise Banking
            </span>
            <span className="h-3 w-px bg-black/10" aria-hidden="true" />
            <span className="bg-gradient-to-r from-[#0071E3] to-[#0051A8] bg-clip-text font-semibold text-transparent">
              Policy-Grounded RAG AI
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.08, ease: APPLE_EASE }}
            className="font-display text-5xl font-semibold tracking-[-0.04em] text-[#1D1D1F] sm:text-6xl lg:text-[4.75rem] lg:leading-[1.08]"
          >
            Modern banking.
            <span className="mt-1 block bg-gradient-to-r from-[#1D1D1F] via-[#0071E3] to-[#0051A8] bg-clip-text pb-2 text-transparent">
              Reimagined for clarity.
            </span>
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.16, ease: APPLE_EASE }}
            className="mt-5 font-display text-xl font-medium tracking-[-0.02em] text-[#6E6E73] sm:text-2xl"
          >
            Engineered for&nbsp;
            <RotatingWords
              words={[
                "Smart Decisions.",
                "Trusted Transfers.",
                "Policy-Grounded AI.",
                "Everyday Clarity.",
              ]}
              className="font-semibold text-[#1D1D1F]"
            />
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.24, ease: APPLE_EASE }}
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#6E6E73] sm:text-[19px] sm:leading-[1.55]"
          >
            BankNova unifies savings &amp; current accounts, saga-orchestrated
            transfers, loans, and real-time alerts — paired with an AI Concierge
            that cites official policy documents.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.32, ease: APPLE_EASE }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
          >
            <Button
              size="lg"
              className="group px-8"
              onClick={() => setLocation(dashboardHref)}
            >
              {user ? "Open Dashboard" : "Open an Account"}
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="px-8"
              onClick={() => setLocation(assistantHref)}
            >
              <Sparkles className="h-4 w-4 text-[#0071E3]" />
              {user ? "Ask AI Concierge" : "Try AI Concierge"}
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.42, ease: APPLE_EASE }}
            className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-xs font-medium text-[#86868B]"
          >
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              JWT &amp; Google OAuth 2.0
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-[#0071E3]" />
              Kafka Saga Ledger
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Verified RAG Citations
            </span>
          </motion.div>
        </div>

        {/* Scroll-Linked Parallax Banking Stage */}
        <ParallaxStage
          yRange={[36, -32]}
          scaleRange={[0.96, 1.015]}
          className="mx-auto mt-16 max-w-5xl"
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, delay: 0.35, ease: APPLE_EASE }}
            className="relative rounded-[32px] border border-black/[0.07] bg-white/80 p-4 shadow-float backdrop-blur-2xl sm:p-6 lg:p-8"
          >
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Primary Titanium Card */}
              <div className="bank-card-navy relative flex flex-col justify-between overflow-hidden rounded-[24px] p-7 text-white shadow-bank-card lg:col-span-7 sm:p-8">
                <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#0071E3]/25 blur-3xl" />
                <div className="relative z-10 flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/60">
                      BankNova Private Savings
                    </p>
                    <p className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] tabular-nums sm:text-5xl">
                      ₹4,82,950.00
                    </p>
                  </div>
                  <span className="rounded-full border border-emerald-400/25 bg-emerald-400/15 px-3 py-1 text-[11px] font-medium tracking-wide text-emerald-300">
                    ACTIVE
                  </span>
                </div>
                <div className="relative z-10 mt-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-white/65">
                  <span className="font-mono tracking-[0.12em]">
                    BN10 •••• •••• 8842
                  </span>
                  <span className="font-medium text-white/90">
                    Instant Saga Transfers
                  </span>
                </div>
              </div>

              {/* Stacked Live Settlement + AI Concierge Cards */}
              <div className="flex flex-col justify-between gap-4 lg:col-span-5">
                <div className="rounded-[22px] border border-black/[0.06] bg-[#F5F5F7]/80 p-5 transition-colors hover:bg-[#F5F5F7]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#6E6E73]">
                      Recent Settlement
                    </span>
                    <Badge variant="success" className="text-[10px]">
                      COMPLETED
                    </Badge>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#0071E3] shadow-xs">
                        <ArrowUpRight className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#1D1D1F]">
                          Rent &amp; Escrow
                        </p>
                        <p className="font-mono text-[11px] text-[#86868B]">
                          TXN-90214
                        </p>
                      </div>
                    </div>
                    <span className="font-display text-base font-semibold text-[#1D1D1F] tabular-nums">
                      ₹24,500
                    </span>
                  </div>
                </div>

                <div className="rounded-[22px] border border-[#0071E3]/15 bg-gradient-to-br from-[#FBFBFD] to-[#EBF4FF]/55 p-5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1D1D1F] text-white">
                      <Brain className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-semibold text-[#1D1D1F]">
                      AI Concierge
                    </span>
                    <span className="ml-auto flex h-2 w-2 rounded-full bg-emerald-500" />
                  </div>
                  <p className="mt-3 text-[13px] leading-relaxed text-[#6E6E73]">
                    “Daily outbound transfer limit is{" "}
                    <strong className="font-semibold text-[#1D1D1F]">
                      ₹1,00,000
                    </strong>{" "}
                    for verified accounts.”
                  </p>
                  <p className="mt-2 font-mono text-[11px] font-medium text-[#0071E3]">
                    [1] transfer-limits-policy.md
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </ParallaxStage>
      </section>

      {/* ACT 2 — Monochromatic Partner Strip */}
      <section className="border-y border-black/[0.06] bg-[#FBFBFD] py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-stretch gap-6 overflow-hidden lg:flex-row lg:items-center lg:gap-10">
            <div className="shrink-0 text-center lg:text-left">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#86868B]">
                Trusted worldwide
              </p>
              <p className="mt-0.5 text-sm font-medium text-[#1D1D1F]">
                Built for modern financial teams
              </p>
            </div>
            <div className="hidden h-10 w-px shrink-0 bg-black/[0.08] lg:block" />
            <div className="relative min-w-0 flex-1 overflow-hidden">
              <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#FBFBFD] to-transparent" />
              <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#FBFBFD] to-transparent" />
              <div className="flex w-max items-center gap-12 animate-scroll lg:gap-16">
                {[...trustLogos, ...trustLogos].map((logo, index) => (
                  <div
                    key={`${logo.id}-${index}`}
                    className="flex shrink-0 items-center gap-2.5 text-[#86868B] transition-colors duration-300 hover:text-[#1D1D1F]"
                    role="img"
                    aria-label={logo.label}
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-black/[0.04] text-current">
                      {logo.mark}
                    </div>
                    <span className="text-[15px] font-medium tracking-[-0.01em] whitespace-nowrap">
                      {logo.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ACT 3 — Obsidian Sticky Storytelling Showcase (Apple Pro Section) */}
      <section className="apple-bg-dark relative py-28 text-white lg:py-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AppleReveal className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2997FF]">
              Designed from the core out
            </p>
            <h2 className="mt-4 font-display text-4xl font-semibold tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl lg:leading-[1.06]">
              Every detail engineered for financial clarity.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#A1A1A6] sm:text-lg">
              Explore how BankNova unifies core banking, real-time analytics,
              and policy-grounded AI into one cohesive architecture.
            </p>
          </AppleReveal>

          {/* Interactive Chapter Selector Pills */}
          <div className="mt-12 flex flex-wrap justify-center gap-2">
            {storyChapters.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveChapter(idx)}
                className={cn(
                  "rounded-full px-5 py-2 text-xs font-medium tracking-tight transition-all duration-300",
                  activeChapter === idx
                    ? "bg-white text-[#1D1D1F] shadow-sm"
                    : "border border-white/15 bg-white/[0.06] text-[#A1A1A6] hover:bg-white/[0.12] hover:text-white",
                )}
              >
                {ch.eyebrow}
              </button>
            ))}
          </div>

          <div className="mt-16 grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Scroll-Driven Narrative Chapters */}
            <div className="space-y-12 lg:col-span-5 lg:space-y-24 lg:py-8">
              {storyChapters.map((chapter, idx) => (
                <motion.div
                  key={chapter.id}
                  onViewportEnter={() => setActiveChapter(idx)}
                  viewport={{ amount: 0.55 }}
                  onClick={() => setActiveChapter(idx)}
                  className={cn(
                    "cursor-pointer rounded-[28px] border p-7 transition-all duration-500",
                    activeChapter === idx
                      ? "border-white/20 bg-white/[0.07] opacity-100"
                      : "border-white/[0.06] bg-white/[0.02] opacity-55 hover:opacity-85",
                  )}
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2997FF]">
                    {chapter.eyebrow}
                  </p>
                  <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.025em] text-white sm:text-3xl">
                    {chapter.title}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-[#A1A1A6] sm:text-[15px]">
                    {chapter.description}
                  </p>
                  <ul className="mt-6 space-y-3">
                    {chapter.points.map((row) => (
                      <li
                        key={row.text}
                        className="flex items-center gap-3 text-sm text-white/85"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#2997FF]">
                          <row.icon className="h-4 w-4" />
                        </div>
                        <span>{row.text}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>

            {/* Right Sticky Visual Stage */}
            <div className="lg:sticky lg:top-28 lg:col-span-7">
              <div className="relative overflow-hidden rounded-[32px] border border-white/12 bg-[#161617] p-6 shadow-2xl sm:p-8 lg:p-10">
                <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#0071E3]/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />

                <AnimatePresence mode="wait">
                  {activeChapter === 0 && (
                    <motion.div
                      key="stage-banking"
                      initial={{ opacity: 0, y: 20, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -16, scale: 0.98 }}
                      transition={{ duration: 0.45, ease: APPLE_EASE }}
                      className="relative z-10 space-y-4"
                    >
                      <div className="flex items-center justify-between border-b border-white/10 pb-4">
                        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A1A1A6]">
                          Active Accounts
                        </span>
                        <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-medium text-emerald-300">
                          2 Active
                        </span>
                      </div>

                      <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                        <div>
                          <p className="font-display text-base font-semibold text-white">
                            Primary Savings
                          </p>
                          <p className="mt-1 font-mono text-xs text-[#86868B]">
                            BN100048291
                          </p>
                        </div>
                        <p className="font-display text-xl font-semibold text-[#2997FF] tabular-nums">
                          ₹3,24,500.00
                        </p>
                      </div>

                      <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                        <div>
                          <p className="font-display text-base font-semibold text-white">
                            Business Current
                          </p>
                          <p className="mt-1 font-mono text-xs text-[#86868B]">
                            BN200091844
                          </p>
                        </div>
                        <p className="font-display text-xl font-semibold text-emerald-400 tabular-nums">
                          ₹1,58,450.00
                        </p>
                      </div>

                      <div className="rounded-2xl border border-[#2997FF]/25 bg-[#0071E3]/10 p-4 text-xs text-[#A1A1A6]">
                        <span className="font-semibold text-white">
                          Kafka Saga Guarantee:
                        </span>{" "}
                        Every inter-account transfer validates, debits, and
                        credits atomically with automatic rollback on failure.
                      </div>
                    </motion.div>
                  )}

                  {activeChapter === 1 && (
                    <motion.div
                      key="stage-visibility"
                      initial={{ opacity: 0, y: 20, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -16, scale: 0.98 }}
                      transition={{ duration: 0.45, ease: APPLE_EASE }}
                      className="relative z-10 space-y-5"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-medium text-[#86868B]">
                            Monthly Settlement Activity
                          </p>
                          <p className="mt-1 font-display text-3xl font-semibold text-white tabular-nums">
                            ₹6,42,000
                          </p>
                        </div>
                        <span className="rounded-full bg-[#0071E3]/20 px-3 py-1 text-xs font-medium text-[#2997FF]">
                          +14.2% MoM
                        </span>
                      </div>

                      <div className="grid h-40 grid-cols-7 items-end gap-3 border-b border-white/10 pb-3">
                        {[
                          { day: "Mon", pct: 44, val: "₹62k" },
                          { day: "Tue", pct: 68, val: "₹94k" },
                          { day: "Wed", pct: 52, val: "₹74k" },
                          { day: "Thu", pct: 82, val: "₹1.1L" },
                          { day: "Fri", pct: 64, val: "₹88k" },
                          { day: "Sat", pct: 95, val: "₹1.3L" },
                          { day: "Sun", pct: 76, val: "₹84k" },
                        ].map((bar, i) => (
                          <div
                            key={bar.day}
                            className="group flex h-full flex-col items-center justify-end gap-2"
                          >
                            <span className="text-[10px] font-medium text-[#A1A1A6] opacity-0 transition-opacity group-hover:opacity-100">
                              {bar.val}
                            </span>
                            <div className="flex h-28 w-full items-end">
                              <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: `${bar.pct}%` }}
                                transition={{
                                  duration: 0.7,
                                  delay: i * 0.05,
                                  ease: APPLE_EASE,
                                }}
                                className="w-full rounded-t-xl bg-gradient-to-t from-[#0051A8] via-[#0071E3] to-[#64B5F6]"
                              />
                            </div>
                            <span className="text-[11px] font-medium text-[#86868B]">
                              {bar.day}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                          <div className="flex items-center justify-between text-xs text-[#A1A1A6]">
                            <span>Savings</span>
                            <span className="font-mono text-white">67%</span>
                          </div>
                          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full w-[67%] rounded-full bg-[#2997FF]" />
                          </div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                          <div className="flex items-center justify-between text-xs text-[#A1A1A6]">
                            <span>Current</span>
                            <span className="font-mono text-white">33%</span>
                          </div>
                          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full w-[33%] rounded-full bg-emerald-400" />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeChapter === 2 && (
                    <motion.div
                      key="stage-concierge"
                      initial={{ opacity: 0, y: 20, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -16, scale: 0.98 }}
                      transition={{ duration: 0.45, ease: APPLE_EASE }}
                      className="relative z-10 space-y-4"
                    >
                      <div className="flex justify-end">
                        <div className="rounded-3xl rounded-br-md bg-[#0071E3] px-4 py-2.5 text-xs font-medium text-white shadow-sm">
                          What is my daily transfer limit?
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#2997FF]">
                          <Brain className="h-4 w-4" />
                        </div>
                        <div className="flex-1 rounded-3xl rounded-tl-md border border-white/10 bg-white/[0.05] p-5">
                          <div className="mb-2 flex items-center gap-2">
                            <span className="text-xs font-semibold text-white">
                              BankNova Concierge
                            </span>
                            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-medium text-emerald-300">
                              Policy Verified
                            </span>
                          </div>
                          <p className="text-xs leading-relaxed text-[#D1D1D6] sm:text-[13px]">
                            Verified BankNova customers have a daily outbound
                            transfer limit of{" "}
                            <strong className="text-white">₹1,00,000</strong>{" "}
                            across savings accounts.
                          </p>
                          <div className="mt-3.5 rounded-xl border border-white/10 border-l-2 border-l-[#2997FF] bg-black/40 px-3 py-2 text-[11px]">
                            <p className="font-semibold text-[#2997FF]">
                              [1] Transfer Limits Policy
                            </p>
                            <p className="mt-0.5 text-[#86868B]">
                              Section 2.1 — Standard KYC verified daily cap…
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ACT 4 — Apple-Style Compact Bento Grid ("Built for every financial goal") */}
      <section className="apple-bg-surface py-24 lg:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <AppleReveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0071E3]">
              Capabilities
            </p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.035em] text-[#1D1D1F] sm:text-5xl">
              Built for every financial goal.
            </h2>
            <p className="mt-3.5 text-base text-[#6E6E73] sm:text-lg">
              Whether you are saving, transferring, borrowing, or verifying
              policy.
            </p>
          </AppleReveal>

          <AppleStagger className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-6">
            {/* Wide Bento 1: Everyday banking */}
            <AppleStaggerItem className="md:col-span-4">
              <div className="apple-bento-card group relative flex h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-white via-white to-[#F0F7FF] p-6 sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EBF4FF] text-[#0071E3] transition-transform duration-300 group-hover:scale-105">
                    <Calculator className="h-4 w-4" />
                  </div>
                  <span className="rounded-full border border-black/[0.06] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#6E6E73]">
                    Savings &amp; Current
                  </span>
                </div>
                <div className="mt-5">
                  <h3 className="font-display text-xl font-semibold tracking-[-0.025em] text-[#1D1D1F]">
                    Everyday banking
                  </h3>
                  <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#6E6E73]">
                    Open accounts, monitor real-time balances, and manage
                    instant deposits inside one serene workspace.
                  </p>
                </div>
              </div>
            </AppleStaggerItem>

            {/* Dark Obsidian Bento 2: Reliable transfers */}
            <AppleStaggerItem className="md:col-span-2">
              <div className="bank-card-navy group relative flex h-full flex-col justify-between overflow-hidden rounded-[24px] p-6 text-white shadow-elevated transition-transform duration-500 hover:-translate-y-1 sm:p-7">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/12 text-[#64B5F6] transition-transform duration-300 group-hover:scale-105">
                    <Landmark className="h-4 w-4" />
                  </div>
                  <span className="rounded-full border border-emerald-400/25 bg-emerald-400/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                    Atomic Saga
                  </span>
                </div>
                <div className="mt-5">
                  <h3 className="font-display text-xl font-semibold tracking-[-0.025em] text-white">
                    Reliable transfers
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/70">
                    Kafka saga orchestration with transparent settlement states.
                  </p>
                </div>
              </div>
            </AppleStaggerItem>

            {/* Bento 3: Loan clarity */}
            <AppleStaggerItem className="md:col-span-2">
              <div className="apple-bento-card group flex h-full flex-col justify-between p-6 sm:p-7">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F5F5F7] text-[#0071E3] transition-colors duration-300 group-hover:bg-[#0071E3] group-hover:text-white">
                    <Target className="h-4 w-4" />
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-[#0071E3]">
                    Live EMI
                  </span>
                </div>
                <div className="mt-5">
                  <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                    Loan clarity
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#6E6E73]">
                    Estimate monthly EMIs, apply, and track underwriting live.
                  </p>
                </div>
              </div>
            </AppleStaggerItem>

            {/* Wide Bento 4: RAG AI Concierge */}
            <AppleStaggerItem className="md:col-span-4">
              <div className="apple-bento-card group relative flex h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#FBFBFD] via-white to-[#F0F7FF] p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="ai-glow-ring flex h-10 w-10 items-center justify-center rounded-2xl text-[#0071E3] transition-transform duration-300 group-hover:scale-105">
                    <Brain className="h-4 w-4" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0071E3]/15 bg-white px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#0051A8]">
                    <Sparkles className="h-3 w-3 text-[#0071E3]" />
                    [1] policy-verified.md
                  </span>
                </div>
                <div className="mt-5">
                  <h3 className="font-display text-xl font-semibold tracking-[-0.025em] text-[#1D1D1F]">
                    RAG AI Concierge
                  </h3>
                  <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#6E6E73]">
                    Policy-grounded answers on fees, KYC, and transfer limits —
                    complete with verifiable source citations every time.
                  </p>
                </div>
              </div>
            </AppleStaggerItem>

            {/* Bento 5: Enterprise security */}
            <AppleStaggerItem className="md:col-span-3">
              <div className="apple-bento-card group flex h-full flex-col justify-between p-6 sm:p-7">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 transition-transform duration-300 group-hover:scale-105">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                    JWT · OAuth 2.0
                  </span>
                </div>
                <div className="mt-5">
                  <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                    Enterprise security
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#6E6E73]">
                    JWT sessions, refresh tokens, immutable audit logging, and
                    Sign in with Google protected by default.
                  </p>
                </div>
              </div>
            </AppleStaggerItem>

            {/* Bento 6: Instant insights */}
            <AppleStaggerItem className="md:col-span-3">
              <div className="apple-bento-card group flex h-full flex-col justify-between p-6 sm:p-7">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EBF4FF] text-[#0071E3] transition-transform duration-300 group-hover:scale-105">
                    <Zap className="h-4 w-4" />
                  </div>
                  <span className="font-mono text-[11px] font-medium text-[#86868B]">
                    Sub-second RAG
                  </span>
                </div>
                <div className="mt-5">
                  <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                    Instant insights
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#6E6E73]">
                    Get verified policy answers in seconds instead of digging
                    through dense manuals or waiting on support.
                  </p>
                </div>
              </div>
            </AppleStaggerItem>
          </AppleStagger>
        </div>
      </section>

      {/* ACT 5 — Impact by the Numbers */}
      <section className="apple-bg-light py-28 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AppleReveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-4xl font-semibold tracking-[-0.035em] text-[#1D1D1F] sm:text-5xl">
              Scale you can measure.
            </h2>
            <p className="mt-4 text-base text-[#6E6E73] sm:text-lg">
              Enterprise performance for customers who bank — and ask smarter
              questions — with BankNova.
            </p>
          </AppleReveal>

          <AppleStagger className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {statistics.map((stat) => (
              <AppleStaggerItem key={stat.label}>
                <div className="rounded-[28px] border border-black/[0.06] bg-[#FBFBFD] p-8 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated">
                  <Counter
                    targetValue={stat.numericValue}
                    suffix={stat.suffix}
                    duration={2200}
                    className="font-display text-4xl font-semibold tracking-[-0.04em] text-[#1D1D1F] tabular-nums sm:text-5xl"
                  />
                  <div className="mt-3 text-base font-semibold text-[#1D1D1F]">
                    {stat.label}
                  </div>
                  <div className="mt-1 text-xs leading-relaxed text-[#6E6E73]">
                    {stat.description}
                  </div>
                </div>
              </AppleStaggerItem>
            ))}
          </AppleStagger>
        </div>
      </section>

      {/* ACT 6 — Three Steps + Philosophy */}
      <section className="apple-bg-surface py-28">
        <div className="mx-auto max-w-7xl space-y-24 px-4 sm:px-6 lg:px-8">
          <div>
            <AppleReveal className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0071E3]">
                How it works
              </p>
              <h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.035em] text-[#1D1D1F] sm:text-5xl">
                Three steps. One unified platform.
              </h2>
              <p className="mt-4 text-base text-[#6E6E73] sm:text-lg">
                Streamlined digital onboarding designed for speed, security, and
                immediate clarity.
              </p>
            </AppleReveal>

            <div className="relative mt-16">
              {/* Connecting rail on desktop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[16.66%] right-[16.66%] top-14 hidden h-px bg-gradient-to-r from-[#0071E3]/20 via-[#0071E3]/50 to-[#0071E3]/20 md:block"
              />

              <AppleStagger className="grid gap-6 md:grid-cols-3">
                {[
                  {
                    step: "01",
                    tag: "~60 seconds",
                    icon: ShieldCheck,
                    title: "Create your profile",
                    desc: "Register with email or Sign in with Google, then step straight into your encrypted dashboard.",
                  },
                  {
                    step: "02",
                    tag: "Zero paperwork",
                    icon: Wallet,
                    title: "Bank with confidence",
                    desc: "Open accounts, deposit funds, apply for loans, and transfer with saga-backed reliability.",
                  },
                  {
                    step: "03",
                    tag: "Policy-cited AI",
                    icon: Brain,
                    title: "Ask the AI Concierge",
                    desc: "Get RAG-grounded answers on fees, limits, loans, and KYC — with verifiable citations.",
                  },
                ].map((step) => (
                  <AppleStaggerItem key={step.title}>
                    <div className="apple-bento-card group relative flex h-full flex-col justify-between overflow-hidden p-8">
                      {/* Oversized architectural step numeral */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-6 top-4 font-display text-6xl font-semibold tracking-[-0.05em] text-black/[0.04] transition-colors duration-300 group-hover:text-[#0071E3]/[0.08]"
                      >
                        {step.step}
                      </span>

                      <div className="relative z-10">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EBF4FF] text-[#0071E3] shadow-xs transition-all duration-300 group-hover:scale-105 group-hover:bg-[#0071E3] group-hover:text-white">
                            <step.icon className="h-5 w-5" />
                          </div>
                          <span className="rounded-full border border-black/[0.06] bg-[#F5F5F7] px-3 py-1 text-[11px] font-medium text-[#6E6E73]">
                            {step.tag}
                          </span>
                        </div>

                        <p className="mt-7 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0071E3]">
                          Step {step.step}
                        </p>
                        <h3 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.025em] text-[#1D1D1F]">
                          {step.title}
                        </h3>
                        <p className="mt-2.5 text-[15px] leading-relaxed text-[#6E6E73]">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  </AppleStaggerItem>
                ))}
              </AppleStagger>
            </div>
          </div>

          <div>
            <AppleReveal className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0071E3]">
                Our Philosophy
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#1D1D1F] sm:text-4xl">
                Built on banking-grade principles.
              </h2>
            </AppleReveal>

            <AppleStagger className="mt-12 grid gap-6 md:grid-cols-3">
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
                <AppleStaggerItem key={belief.title}>
                  <div className="h-full rounded-[28px] border border-black/[0.06] bg-white p-8 shadow-card">
                    <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                      {belief.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#6E6E73]">
                      {belief.desc}
                    </p>
                    <ul className="mt-5 space-y-2.5 text-sm text-[#1D1D1F]/80">
                      {belief.points.map((point) => (
                        <li key={point} className="flex items-center gap-2.5">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </AppleStaggerItem>
              ))}
            </AppleStagger>
          </div>
        </div>
      </section>

      {/* ACT 7 — Final Obsidian Executive CTA */}
      <section className="apple-bg-light px-4 py-24 sm:px-6 lg:px-8">
        <AppleReveal>
          <div className="bank-card-navy relative mx-auto max-w-6xl overflow-hidden rounded-[36px] px-6 py-20 text-center text-white shadow-bank-card sm:px-14 sm:py-24">
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#0071E3]/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl" />

            <div className="relative z-10">
              <h2 className="font-display text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
                Take control of your finances today.
              </h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
                Join customers who bank securely and get verifiable,
                policy-grounded answers from BankNova Concierge.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
                <Button
                  size="lg"
                  className="bg-white px-8 text-[#1D1D1F] hover:bg-white/90"
                  onClick={() => setLocation(dashboardHref)}
                >
                  {user ? "Explore Dashboard" : "Open an Account"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  className="border-white/15 bg-white/10 px-8 text-white hover:bg-white/20 hover:text-white"
                  onClick={() => setLocation(assistantHref)}
                >
                  <Sparkles className="h-4 w-4 text-[#64B5F6]" />
                  {user ? "Open AI Concierge" : "Try AI Concierge"}
                </Button>
              </div>
              {!user && (
                <p className="mt-7 text-sm text-white/60">
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="font-medium text-white underline-offset-4 hover:underline"
                  >
                    Sign in
                  </Link>
                </p>
              )}
            </div>
          </div>
        </AppleReveal>
      </section>

      <Footer />
    </div>
  );
}
