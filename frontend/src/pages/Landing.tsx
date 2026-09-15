import { motion } from "framer-motion";
import { Link, useLocation } from "wouter";
import Typewriter from "typewriter-effect";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  Calculator,
  Eye,
  Landmark,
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
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Counter from "@/components/ui/Counter";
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

const trustLogos = [
  { id: "ledger", label: "Ledger" },
  { id: "clearpay", label: "ClearPay" },
  { id: "northstar", label: "Northstar" },
  { id: "apex", label: "Apex Bank" },
  { id: "orbit", label: "Orbit Pay" },
  { id: "harbor", label: "Harbor" },
  { id: "volt", label: "Volt Finance" },
];

const statistics = [
  {
    numericValue: 120000,
    suffix: "+",
    label: "Accounts Opened",
    icon: <Wallet className="h-6 w-6" />,
    description: "Savings & current under management",
  },
  {
    numericValue: 850000,
    suffix: "+",
    label: "Transfers Settled",
    icon: <BarChart3 className="h-6 w-6" />,
    description: "Saga-backed money movement",
  },
  {
    numericValue: 99,
    suffix: "%",
    label: "Uptime Target",
    icon: <Target className="h-6 w-6" />,
    description: "Gateway & core services",
  },
  {
    numericValue: 45000,
    suffix: "+",
    label: "AI Answers Grounded",
    icon: <Brain className="h-6 w-6" />,
    description: "RAG citations from BankNova policy",
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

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

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden px-4 pb-24 pt-20">
        <div className="pointer-events-none absolute inset-0 hero-gradient" />
        <div className="pointer-events-none absolute inset-0 financial-grid-bg opacity-40" />

        <motion.div
          className="relative z-10 mx-auto max-w-6xl"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="max-w-3xl text-left">
            <div className="relative mb-6 inline-flex items-center rounded-full border border-slate-200 bg-white/90 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm backdrop-blur">
              <Sparkles className="mr-2 h-4 w-4 text-brand" />
              Enterprise banking with RAG AI Concierge
              <BorderBeam
                width={340}
                height={44}
                duration={4}
                colorFrom="#0B5CAD"
                colorTo="#0D9488"
                opacity={0.85}
                borderThickness={2}
                beamBorderRadius={25}
              />
            </div>

            <h1 className="font-outfit text-4xl font-semibold tracking-tight text-brand-navy sm:text-5xl lg:text-6xl">
              Banking wisdom built for
              <span className="mt-2 block text-brand">
                <Typewriter
                  options={{
                    strings: [
                      "Smart Decisions",
                      "Trusted Transfers",
                      "Policy-Grounded AI",
                      "Everyday Banking",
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

            <p className="mt-6 max-w-xl text-lg text-slate-500">
              BankNova unifies accounts, transfers, loans, and notifications
              behind a secure API gateway — plus an AI Concierge that answers
              from your real fee schedules, limits, and KYC policies via RAG.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Button
                size="lg"
                className="group h-12 rounded-sm px-10 text-base"
                onClick={() => setLocation(assistantHref)}
              >
                {user ? "Chat with AI Concierge" : "Try AI Concierge"}
                <Brain className="h-5 w-5 transition-transform group-hover:scale-110" />
              </Button>
              <Button
                size="lg"
                variant="secondary"
                className="group h-12 rounded-sm px-10 text-base"
                onClick={() => setLocation(dashboardHref)}
              >
                {user ? "Go to Dashboard" : "Open an account"}
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Trusted by */}
      <motion.section
        ref={logosContainerAnim.ref}
        variants={logosContainerAnim.variants}
        initial={logosContainerAnim.initial}
        animate={logosContainerAnim.animate}
        className="border-y border-slate-200 bg-white py-12"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-stretch gap-6 overflow-hidden lg:flex-row lg:items-center lg:gap-8">
            <div className="shrink-0 text-center lg:text-left">
              <p className="font-outfit text-lg font-semibold text-slate-400">
                Trusted by leading
              </p>
              <p className="font-outfit text-lg font-semibold text-slate-400">
                financial teams worldwide
              </p>
            </div>
            <div className="hidden h-16 w-px shrink-0 bg-slate-200 lg:block" />
            <div className="min-w-0 flex-1 overflow-hidden">
              <div className="flex w-max items-center gap-10 animate-scroll lg:gap-14">
                {[...trustLogos, ...trustLogos].map((logo, index) => (
                  <div
                    key={`${logo.id}-${index}`}
                    className="flex shrink-0 items-center gap-2 text-slate-400 transition-colors hover:text-brand-navy"
                    role="img"
                    aria-label={logo.label}
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-brand-soft/60 font-outfit text-xs font-bold text-brand">
                      {logo.label.charAt(0)}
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

      {/* Usage demonstrations */}
      <motion.section
        ref={featureStagger.container.ref}
        variants={featureStagger.container.variants}
        initial={featureStagger.container.initial}
        animate={featureStagger.container.animate}
        className="py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={featureStagger.item.variants}
            className="mb-24 grid items-center gap-12 lg:grid-cols-2"
          >
            <div>
              <h2 className="font-outfit mb-6 text-3xl font-semibold text-[#0B5CAD] sm:text-4xl">
                Open accounts and move money with confidence
              </h2>
              <p className="mb-6 text-xl text-slate-500">
                Register once, open savings or current accounts, and send
                transfers with Kafka-backed saga reliability — so every debit
                and credit settles consistently across services.
              </p>
              <div className="space-y-4">
                <div className="flex items-center">
                  <Wallet className="mr-3 h-5 w-5 text-[#0B5CAD]" />
                  <span className="text-slate-500">
                    Savings & current account opening
                  </span>
                </div>
                <div className="flex items-center">
                  <Landmark className="mr-3 h-5 w-5 text-[#0B5CAD]" />
                  <span className="text-slate-500">
                    Saga-orchestrated transfers
                  </span>
                </div>
                <div className="flex items-center">
                  <Eye className="mr-3 h-5 w-5 text-[#0B5CAD]" />
                  <span className="text-slate-500">
                    Real-time balances and status tracking
                  </span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="rounded-2xl bg-gradient-to-br from-brand-soft to-blue-50 p-8">
                <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-slate-200 bg-white shadow-lg">
                  <Wallet className="mb-4 h-12 w-12 text-brand" />
                  <p className="text-slate-500">Open account · Deposit · Transfer</p>
                  <div className="mt-4 flex gap-2">
                    <span className="rounded-md bg-brand-soft px-3 py-1 text-xs font-medium text-brand">
                      SAVINGS
                    </span>
                    <span className="rounded-md bg-teal-50 px-3 py-1 text-xs font-medium text-brand-green">
                      CURRENT
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={featureStagger.item.variants}
            className="mb-24 grid items-center gap-12 lg:grid-cols-2"
          >
            <div className="lg:order-2">
              <h2 className="font-outfit mb-6 text-3xl font-semibold text-[#0D9488] sm:text-4xl">
                Visualize your financial health
              </h2>
              <p className="mb-6 text-xl text-slate-500">
                See balances, transfer history, and loan activity in one clear
                dashboard — so you always know where your money stands.
              </p>
              <div className="space-y-4">
                <div className="flex items-center">
                  <PieChart className="mr-3 h-5 w-5 text-[#0D9488]" />
                  <span className="text-slate-500">
                    Account mix at a glance
                  </span>
                </div>
                <div className="flex items-center">
                  <BarChart3 className="mr-3 h-5 w-5 text-[#0D9488]" />
                  <span className="text-slate-500">
                    Transfer volume and outcomes
                  </span>
                </div>
                <div className="flex items-center">
                  <TrendingUp className="mr-3 h-5 w-5 text-[#0D9488]" />
                  <span className="text-slate-500">
                    Balance trends over time
                  </span>
                </div>
              </div>
            </div>
            <div className="lg:order-1">
              <div className="rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-50 p-8">
                <div className="h-64 rounded-lg border border-slate-200 bg-white p-6 shadow-lg">
                  <div className="grid h-full grid-cols-2 gap-4">
                    <div className="rounded-lg bg-brand-soft/80 p-4">
                      <PieChart className="mb-2 h-8 w-8 text-brand" />
                      <p className="text-sm text-slate-500">Balances</p>
                    </div>
                    <div className="rounded-lg bg-teal-50 p-4">
                      <BarChart3 className="mb-2 h-8 w-8 text-brand-green" />
                      <p className="text-sm text-slate-500">Transfers</p>
                    </div>
                    <div className="col-span-2 rounded-lg bg-slate-50 p-4">
                      <TrendingUp className="mb-2 h-8 w-8 text-brand-premium" />
                      <p className="text-sm text-slate-500">
                        Financial health overview
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={featureStagger.item.variants}
            className="grid items-center gap-12 lg:grid-cols-2"
          >
            <div>
              <h2 className="font-outfit mb-6 text-3xl font-semibold text-[#003B70] sm:text-4xl">
                Chat with your personal banking advisor
              </h2>
              <p className="mb-6 text-xl text-slate-500">
                BankNova Concierge uses retrieval-augmented generation (RAG) to
                answer fees, transfer limits, loan FAQs, and KYC questions —
                grounded in BankNova policy documents with citations.
              </p>
              <div className="space-y-4">
                <div className="flex items-center">
                  <MessageSquare className="mr-3 h-5 w-5 text-[#003B70]" />
                  <span className="text-slate-500">
                    Conversational policy guidance
                  </span>
                </div>
                <div className="flex items-center">
                  <BookOpen className="mr-3 h-5 w-5 text-[#003B70]" />
                  <span className="text-slate-500">
                    Answers grounded in fee schedules & limits
                  </span>
                </div>
                <div className="flex items-center">
                  <Shield className="mr-3 h-5 w-5 text-[#003B70]" />
                  <span className="text-slate-500">
                    Cited sources — not generic chat fluff
                  </span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-brand-soft p-8">
                <div className="h-64 rounded-lg border border-slate-200 bg-white p-6 shadow-lg">
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-navy">
                        <Brain className="h-4 w-4 text-brand-soft" />
                      </div>
                      <div className="flex-1 rounded-lg bg-slate-100 p-3">
                        <p className="text-sm text-brand-navy">
                          Daily transfer limit is ₹1,00,000 for verified
                          customers — cited from transfer-limits policy.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start justify-end space-x-3">
                      <div className="max-w-xs rounded-lg bg-brand px-3 py-2 text-sm text-white">
                        What is my daily transfer limit?
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-navy">
                        <Brain className="h-4 w-4 text-brand-soft" />
                      </div>
                      <div className="mt-4 flex items-center space-x-2">
                        <div className="flex space-x-1">
                          {[0, 0.2, 0.4].map((delay) => (
                            <motion.div
                              key={delay}
                              animate={{ y: [0, -8, 0], scale: [1, 1.2, 1] }}
                              transition={{
                                duration: 0.8,
                                repeat: Infinity,
                                ease: "easeInOut",
                                delay,
                              }}
                              className="h-1.5 w-1.5 rounded-full bg-brand"
                            />
                          ))}
                        </div>
                        <p className="text-sm text-slate-500">
                          Concierge is retrieving…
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

      {/* What we believe */}
      <motion.section
        ref={beliefsSectionAnim.ref}
        variants={beliefsSectionAnim.variants}
        initial={beliefsSectionAnim.initial}
        animate={beliefsSectionAnim.animate}
        className="border-t border-slate-200 bg-white py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="font-outfit text-3xl text-brand-navy sm:text-4xl">
              What we believe
            </h2>
          </div>

          <motion.div
            ref={beliefsStagger.container.ref}
            variants={beliefsStagger.container.variants}
            initial={beliefsStagger.container.initial}
            animate={beliefsStagger.container.animate}
            className="grid gap-10 md:grid-cols-3"
          >
            {[
              {
                title: "Banking clarity should be accessible",
                desc: "Everyone deserves clear answers on fees, limits, and products — not buried PDFs.",
                points: [
                  "• RAG AI democratizes policy expertise",
                  "• Simple tools for complex money moves",
                ],
              },
              {
                title: "Reliable systems build trust",
                desc: "Transfers and balances must settle correctly every time.",
                points: [
                  "• Saga orchestration across services",
                  "• JWT + OAuth security by default",
                ],
              },
              {
                title: "Privacy is paramount",
                desc: "Your banking data stays protected behind enterprise controls.",
                points: [
                  "• Role-based access for customers & admins",
                  "• No selling of personal financial data",
                ],
              },
            ].map((belief) => (
              <motion.div key={belief.title} variants={beliefsStagger.item.variants}>
                <h3 className="font-outfit mb-4 text-xl text-brand-navy">
                  {belief.title}
                </h3>
                <p className="mb-4 text-slate-500">{belief.desc}</p>
                <ul className="space-y-2 text-sm text-slate-500">
                  {belief.points.map((point) => (
                    <li key={point}>{point}</li>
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
          <div className="mb-16 text-center">
            <h2 className="font-outfit mb-4 text-3xl text-brand-navy sm:text-4xl">
              How it works
            </h2>
            <p className="mx-auto max-w-3xl text-xl text-slate-500">
              BankNova gets you from signup to smart banking in three steps
            </p>
          </div>

          <motion.div
            ref={stepsStagger.container.ref}
            variants={stepsStagger.container.variants}
            initial={stepsStagger.container.initial}
            animate={stepsStagger.container.animate}
            className="mb-12 grid gap-8 md:grid-cols-3"
          >
            {[
              {
                icon: ShieldCheck,
                color: "#0B5CAD",
                bg: "bg-brand-soft",
                title: "Create your profile",
                desc: "Register with email or Sign in with Google, then access your secure dashboard.",
              },
              {
                icon: Wallet,
                color: "#0D9488",
                bg: "bg-teal-50",
                title: "Bank with confidence",
                desc: "Open accounts, deposit funds, and transfer money with saga-backed reliability.",
              },
              {
                icon: Brain,
                color: "#003B70",
                bg: "bg-slate-100",
                title: "Ask the AI Concierge",
                desc: "Get RAG-grounded answers on fees, limits, loans, and security — with citations.",
              },
            ].map((step) => (
              <motion.div
                key={step.title}
                variants={stepsStagger.item.variants}
                className="text-center"
              >
                <div
                  className={`mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full ${step.bg}`}
                >
                  <step.icon className="h-8 w-8" style={{ color: step.color }} />
                </div>
                <h3 className="font-outfit mb-4 text-xl text-brand-navy">
                  {step.title}
                </h3>
                <p className="text-slate-500">{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* Impact by the Numbers */}
      <section className="border-y border-slate-200 bg-white px-4 py-20 sm:px-6 lg:px-8">
        <motion.div
          className="mx-auto max-w-7xl"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="mb-16 text-center">
            <h2 className="font-outfit mb-4 text-3xl text-brand-navy sm:text-4xl">
              Impact by the Numbers
            </h2>
            <p className="mx-auto max-w-3xl text-xl text-slate-500">
              Real scale from customers who bank — and ask smarter questions —
              with BankNova.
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

      {/* Built for every financial goal */}
      <motion.section
        ref={useCasesAnim.ref}
        variants={useCasesAnim.variants}
        initial={useCasesAnim.initial}
        animate={useCasesAnim.animate}
        className="py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="font-outfit mb-4 text-3xl text-brand-navy sm:text-4xl">
              Built for every financial goal
            </h2>
            <p className="text-xl text-slate-500">
              Whether you are saving, transferring, borrowing, or learning policy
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
                desc: "Open accounts, check balances, and manage deposits in one place",
              },
              {
                icon: Landmark,
                title: "Reliable transfers",
                desc: "Move money with saga orchestration and clear status tracking",
              },
              {
                icon: Target,
                title: "Loan clarity",
                desc: "Ask Concierge about personal loans, eligibility, and timelines",
              },
              {
                icon: Brain,
                title: "RAG AI Concierge",
                desc: "Policy-grounded answers on fees, KYC, and transfer limits",
              },
              {
                icon: ShieldCheck,
                title: "Enterprise security",
                desc: "JWT sessions, refresh tokens, and Sign in with Google",
              },
              {
                icon: Zap,
                title: "Instant insights",
                desc: "Get cited answers in seconds instead of searching docs",
              },
            ].map((item) => (
              <motion.div key={item.title} variants={useCasesStagger.item.variants}>
                <Card className="feature-card-dark h-full p-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-brand-soft">
                    <item.icon className="h-6 w-6 text-brand" />
                  </div>
                  <h3 className="font-outfit mb-2 text-lg text-brand-navy">
                    {item.title}
                  </h3>
                  <p className="text-slate-500">{item.desc}</p>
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
        className="border-t border-slate-200 bg-white py-20"
      >
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-outfit mb-6 text-3xl text-brand-navy sm:text-4xl">
            Take control of your finances today
          </h2>
          <p className="mb-8 text-xl text-slate-500">
            Join customers who bank securely and get policy-grounded answers
            from BankNova Concierge.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              size="lg"
              className="h-12 rounded-sm px-8 text-base"
              onClick={() => setLocation(assistantHref)}
            >
              {user ? "Open AI Concierge" : "Start with AI Concierge"}
              <Sparkles className="h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="group h-12 rounded-sm px-8 text-base"
              onClick={() => setLocation(dashboardHref)}
            >
              {user ? "Explore Dashboard" : "Open an account"}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Button>
          </div>
          {!user && (
            <p className="mt-6 text-sm text-slate-400">
              Already have an account?{" "}
              <Link href="/login" className="text-brand hover:underline">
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
