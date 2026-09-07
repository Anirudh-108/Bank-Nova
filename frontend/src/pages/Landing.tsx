import { motion } from "framer-motion";
import { Link } from "wouter";
import Typewriter from "typewriter-effect";
import {
  ArrowRight,
  Landmark,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";

const features = [
  {
    title: "Accounts",
    description: "Open savings or current accounts and track balances in real time.",
    color: "#486CFF",
    icon: Wallet,
  },
  {
    title: "Transfers",
    description: "Send money with Kafka-backed saga reliability and status tracking.",
    color: "#92FE9E",
    icon: Landmark,
  },
  {
    title: "Security",
    description: "JWT auth, refresh tokens, and Sign in with Google — enterprise ready.",
    color: "#FE92E5",
    icon: ShieldCheck,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-black">
      <section className="relative overflow-hidden bg-black px-4 pb-24 pt-20">
        <div className="pointer-events-none absolute inset-0 hero-gradient" />
        <div className="pointer-events-none absolute inset-0 financial-grid-bg opacity-40" />

        <div className="relative mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-black px-4 py-1.5 text-sm text-zinc-300">
              <Sparkles className="h-4 w-4 text-[#FF5A48]" />
              Enterprise banking platform
            </div>

            <h1 className="font-outfit text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Banking wisdom built for
              <span className="mt-2 block text-[#FF5A48]">
                <Typewriter
                  options={{
                    strings: ["Growth", "Trust", "Speed", "You"],
                    autoStart: true,
                    loop: true,
                    delay: 60,
                    deleteSpeed: 40,
                  }}
                />
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg text-zinc-400">
              BankNova connects accounts, transfers, loans, and notifications
              through a secure API gateway — with the same dark, coral-accented
              experience you know from modern fintech UIs.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/register">
                <Button size="lg" className="rounded-sm">
                  Open an account
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="secondary" className="rounded-sm">
                  Sign in
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl bg-black px-4 pb-24">
        <div className="mb-10">
          <h2 className="font-outfit text-3xl font-semibold text-white">
            Everything you need to bank
          </h2>
          <p className="mt-2 text-zinc-400">
            One composition. Clear actions. Real product surfaces.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="feature-card-dark rounded-lg p-6"
            >
              <div
                className="mb-4 flex h-11 w-11 items-center justify-center rounded-md"
                style={{ backgroundColor: `${feature.color}22` }}
              >
                <feature.icon
                  className="h-5 w-5"
                  style={{ color: feature.color }}
                />
              </div>
              <h3 className="font-outfit text-xl font-semibold text-white">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm text-zinc-400">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="border-t border-zinc-800 bg-black px-4 py-20">
        <div className="mx-auto max-w-6xl rounded-2xl border border-zinc-800 bg-black px-8 py-12 text-center">
          <h2 className="font-outfit text-3xl font-semibold text-white">
            Ready to move money with confidence?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-zinc-400">
            Register with email or Sign in with Google, then open accounts and
            transfer in minutes.
          </p>
          <Link href="/register">
            <Button size="lg" className="mt-8 rounded-sm">
              Start free
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-zinc-800 bg-black px-4 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 text-center">
          <span className="inline-flex rounded-lg bg-white px-3 py-2">
            <BrandLogo imgClassName="h-12 max-w-[240px]" />
          </span>
          <p className="text-sm text-zinc-500">
            © {new Date().getFullYear()} BankNova Enterprise Banking Platform
          </p>
        </div>
      </footer>
    </div>
  );
}
