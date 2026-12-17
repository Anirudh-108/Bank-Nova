import { useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { authApi } from "@/api/banking";
import { getErrorMessage } from "@/api/client";
import { BrandLogo } from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { APPLE_EASE } from "@/lib/animations";

export default function RegisterPage() {
  const [, setLocation] = useLocation();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await authApi.register({
        fullName,
        email,
        mobile,
        password,
      });
      if (!res.success) throw new Error(res.message);
      setSuccess("Account created successfully! Redirecting to sign in…");
      setTimeout(() => setLocation("/login"), 900);
    } catch (err) {
      setError(getErrorMessage(err, "Registration failed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="hero-gradient grid min-h-screen lg:h-screen lg:grid-cols-12 lg:overflow-hidden">
      {/* Left Obsidian Brand Panel */}
      <div className="apple-bg-dark relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:col-span-5 lg:flex xl:p-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#0071E3]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl" />

        <div className="relative z-10">
          <Link href="/" className="inline-flex">
            <BrandLogo
              variant="onDark"
              imgClassName="h-9 w-9"
              textClassName="text-xl"
            />
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: APPLE_EASE }}
          className="relative z-10 space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/90 backdrop-blur-xl">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Instant Digital Onboarding
          </div>
          <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-[-0.035em]">
            Open your BankNova profile in minutes.
          </h1>
          <p className="max-w-md text-[15px] leading-relaxed text-white/65">
            Create your secure customer identity once to open Savings or Current
            accounts, move money reliably, and chat with our policy-grounded AI
            Concierge.
          </p>

          <ul className="space-y-3 pt-2 text-sm text-white/85">
            {[
              "Zero-paperwork Savings & Current accounts",
              "Real-time alerts and loan application tracking",
              "24/7 RAG AI Concierge with verifiable citations",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-white/50">
          <Lock className="h-3.5 w-3.5" />
          <span>Your personal data is never sold · BankNova Privacy First</span>
        </div>
      </div>

      {/* Right Registration Card */}
      <div className="relative flex flex-col justify-center px-4 py-5 sm:px-8 lg:col-span-7 lg:py-6">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-4 flex items-center justify-between lg:justify-end">
            <Link href="/" className="lg:hidden">
              <BrandLogo imgClassName="h-8 w-8" textClassName="text-lg" />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6E6E73] transition hover:text-[#1D1D1F]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </Link>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: APPLE_EASE }}
            className="rounded-[28px] border border-black/[0.06] bg-white p-6 shadow-elevated sm:p-7"
          >
            <div className="mb-5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0071E3]">
                <Sparkles className="h-3.5 w-3.5" />
                New Customer Profile
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.03em] text-[#1D1D1F] sm:text-[28px]">
                Create your account.
              </h2>
              <p className="mt-1 text-sm text-[#6E6E73]">
                Join BankNova and start banking with clarity.
              </p>
            </div>

            <form className="space-y-3" onSubmit={onSubmit}>
              <div className="space-y-1.5">
                <Label htmlFor="fullName">Full name</Label>
                <Input
                  id="fullName"
                  placeholder="Aarav Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  minLength={2}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="aarav@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="mobile">Mobile number (10-digit India)</Label>
                <Input
                  id="mobile"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  pattern="[6-9][0-9]{9}"
                  required
                  placeholder="9876543210"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password (8–64 characters)</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    className="pr-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    maxLength={64}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#86868B] transition hover:text-[#1D1D1F]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  className="rounded-2xl border border-rose-500/20 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
                  role="alert"
                >
                  {error}
                </div>
              )}
              {success && (
                <div
                  className="rounded-2xl border border-emerald-500/20 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700"
                  role="status"
                >
                  {success}
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                className="mt-1 w-full"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating account…
                  </>
                ) : (
                  "Create BankNova Account"
                )}
              </Button>
            </form>

            <p className="mt-5 border-t border-black/[0.06] pt-4 text-center text-sm text-[#6E6E73]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-[#0071E3] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
